interface EmergencyBannerProps {
  message?: string;
}

export function EmergencyBanner({ message }: EmergencyBannerProps) {
  return (
    <div className="rounded-2xl border border-[#E9B3B8] bg-[#FBF0F1] p-4 mb-4">
      <div>
        <h4 className="text-sm font-bold text-[#9E333E]">
          Peringatan Prioritas Darurat Medis
        </h4>
        <p className="text-xs text-[#7F2932] mt-0.5 leading-relaxed">
          {message ||
            "Janji temu ini ditandai sebagai prioritas tinggi oleh Triase AI. Evaluasi klinis segera sangat disarankan."}
        </p>
      </div>
    </div>
  );
}
