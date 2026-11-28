import { Sidebar } from "@/components/shared/Sidebar";

export default function PatientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#091F5B] font-sans antialiased">
      <Sidebar />
      {children}
    </div>
  );
}
