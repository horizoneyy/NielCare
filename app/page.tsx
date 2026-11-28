import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import IntroPage from "@/components/IntroPage";

export default async function HomePage() {
  const cookieStore = await cookies();
  const hasAuthCookie = cookieStore
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));

  // Pengunjung belum login -> langsung render Landing Page tanpa round-trip Supabase Auth
  if (!hasAuthCookie) {
    return <IntroPage />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // If already logged in -> redirect to their dashboard (prioritaskan JWT metadata)
  if (user) {
    let role = user.user_metadata?.role as string | undefined;
    if (!role) {
      const { data: profile } = await supabase
        .from("users")
        .select("role")
        .eq("id", user.id)
        .single();
      role = profile?.role || "patient";
    }
    redirect(`/${role}/dashboard`);
  }

  return <IntroPage />;
}
