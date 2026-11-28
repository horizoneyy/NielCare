import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { SessionTimeout } from "@/components/shared/SessionTimeout";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-poppins",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "NielCare Dental — Manajemen Klinik Gigi Modern & Triase AI",
  description:
    "Platform manajemen klinik gigi terpadu dengan analisis triase gejala AI instan, reservasi jadwal via WhatsApp, rekam medis elektronik (EMR), dan analitik klinik.",
  keywords: ["klinik gigi", "dental", "booking", "triase ai", "nielcare", "rekam medis"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${poppins.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-[#F6F6F6] text-[#091F5B] antialiased">
        <SessionTimeout />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
