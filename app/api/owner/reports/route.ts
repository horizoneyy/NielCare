import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";

interface MedicalRecordCost {
  treatment_cost?: number | null;
}

interface AppointmentReportRow {
  doctor_id: string;
  status: string;
  appointment_date: string;
  created_at: string;
  medical_records?: MedicalRecordCost | MedicalRecordCost[] | null;
}

interface DoctorReportRow {
  id: string;
  user?: { full_name?: string | null } | { full_name?: string | null }[] | null;
}

function getActualCost(appointment: AppointmentReportRow): number {
  if (!appointment.medical_records) return 0;
  const records = Array.isArray(appointment.medical_records)
    ? appointment.medical_records
    : [appointment.medical_records];
  return records[0]?.treatment_cost || 0;
}

function formatLocalDate(d: Date): string {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const adminSupabase = await createAdminClient();
  const hasOwnerMeta = user.user_metadata?.role === "owner";

  // Jalankan seluruh query secara paralel (menggantikan 11 query sekuensial sebelumnya)
  const [roleRes, doctorsRes, appointmentsRes] = await Promise.all([
    hasOwnerMeta
      ? Promise.resolve({ data: { role: "owner" } })
      : adminSupabase.from("users").select("role").eq("id", user.id).single(),
    adminSupabase
      .from("doctors")
      .select("id, user:users!doctors_user_id_fkey(full_name)"),
    adminSupabase
      .from("appointments")
      .select("doctor_id, status, appointment_date, created_at, medical_records(treatment_cost)"),
  ]);

  if (roleRes.data?.role !== "owner") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const allAppointments = (appointmentsRes.data || []) as AppointmentReportRow[];
  const doctors = (doctorsRes.data || []) as DoctorReportRow[];

  // --- Daily appointments: last 7 days (komputasi in-memory, 0 query tambahan) ---
  const now = new Date();
  const dailyMap = new Map<string, number>();
  const dailyKeys: string[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = formatLocalDate(d);
    dailyKeys.push(key);
    dailyMap.set(key, 0);
  }

  const monthStart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    "01",
  ].join("-");

  let monthlyRevenue = 0;
  const doctorStatsMap = new Map<string, { appointments: number; revenue: number }>();

  for (const appt of allAppointments) {
    // Hitung aktivitas 7 hari berdasarkan created_at lokal
    if (appt.created_at) {
      const createdKey = formatLocalDate(new Date(appt.created_at));
      if (dailyMap.has(createdKey)) {
        dailyMap.set(createdKey, (dailyMap.get(createdKey) || 0) + 1);
      }
    }

    // Agregasi performa per dokter
    const current = doctorStatsMap.get(appt.doctor_id) || { appointments: 0, revenue: 0 };
    current.appointments += 1;
    if (appt.status === "done") {
      const cost = getActualCost(appt);
      current.revenue += cost;
      if (appt.appointment_date >= monthStart) {
        monthlyRevenue += cost;
      }
    }
    doctorStatsMap.set(appt.doctor_id, current);
  }

  const dailyAppointments = dailyKeys.map((date) => ({
    date,
    count: dailyMap.get(date) || 0,
  }));

  const doctorPerformance = doctors
    .map((doc) => {
      const userObj = Array.isArray(doc.user) ? doc.user[0] : doc.user;
      const stats = doctorStatsMap.get(doc.id) || { appointments: 0, revenue: 0 };
      return {
        name: userObj?.full_name || "Unknown",
        appointments: stats.appointments,
        revenue: stats.revenue,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);

  return NextResponse.json({
    dailyAppointments,
    doctorPerformance,
    monthlyRevenue,
  });
}
