"use client";

import Logout from "@/components/Logout";

export default function PengawasPage() {
  return (
    <div className="min-h-screen p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard Pengawas / Guru</h1>
          <p className="text-sm text-slate-500">SD Negeri 003 Batam Kota</p>
        </div>
        <Logout />
      </div>
      <p className="mt-6 text-slate-700">
        Halaman pengawasan dan manajemen ujian aktif.
      </p>
    </div>
  );
}
