import { Badge } from "@/components/ui/badge";
import type { AppointmentStatus, EmergencyLevel } from "@/types";

interface StatusBadgeProps {
  status: AppointmentStatus;
}

const STATUS_LABELS_ID: Record<AppointmentStatus, string> = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
  done: "Selesai",
  cancelled: "Dibatalkan",
};

const EMERGENCY_LABELS_ID: Record<EmergencyLevel, string> = {
  critical: "Prioritas Darurat",
  moderate: "Sedang",
  routine: "Rutin",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge variant={status as "pending" | "approved" | "rejected" | "done" | "cancelled"}>
      {STATUS_LABELS_ID[status] || status}
    </Badge>
  );
}

interface EmergencyBadgeProps {
  level?: EmergencyLevel | null;
  label?: string | null;
}

export function EmergencyBadge({ level, label }: EmergencyBadgeProps) {
  const inferVariant = (): EmergencyLevel => {
    if (level && ["critical", "moderate", "routine"].includes(level)) return level as EmergencyLevel;
    if (label) {
      const l = label.toLowerCase();
      if (l.includes("critical") || l.includes("prioritas") || l.includes("darurat")) return "critical";
      if (l.includes("moderate") || l.includes("sedang")) return "moderate";
    }
    return "routine";
  };

  const variant = inferVariant();
  const displayLabel = EMERGENCY_LABELS_ID[variant];

  return (
    <Badge variant={variant} className="px-2.5 py-0.5 font-bold">
      {displayLabel}
    </Badge>
  );
}
