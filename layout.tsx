import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SUMATIF ONLINE SD NEGERI 003 BATAM KOTA",
  description: "Sistem ujian sumatif online SD Negeri 003 Batam Kota"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
