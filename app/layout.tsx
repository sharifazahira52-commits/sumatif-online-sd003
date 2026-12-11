import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sumatif Online - SD Negeri 003 Batam Kota",
  description: "Platform ujian sumatif online SD Negeri 003 Batam Kota",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
