import Link from "next/link";

export default function Home() {
  return (
    <>
      <header className="top">
        <div className="wrap brand">🎓 SUMATIF ONLINE SD NEGERI 003 BATAM KOTA</div>
      </header>
      <main className="wrap">
        <section className="hero">
          <span className="pill">Sistem Ujian Sekolah Berbasis Online</span>
          <h1>SUMATIF ONLINE</h1>
          <h2>SD NEGERI 003 BATAM KOTA</h2>
          <p>Portal ujian digital untuk siswa, guru, dan administrator sekolah.</p>
          <div className="actions">
            <Link className="btn" href="/peserta">Portal Peserta</Link>
            <Link className="btn secondary" href="/pengawas">Portal Pengawas</Link>
            <Link className="btn secondary" href="/admin">Administrator</Link>
          </div>
        </section>
        <div className="grid">
          <div className="card">
            <h3>🧑‍🎓 Peserta</h3>
            <p className="muted">Masuk untuk melihat ujian, mengerjakan soal, dan mengirim jawaban.</p>
            <Link className="btn" href="/peserta">Masuk Peserta</Link>
          </div>
          <div className="card">
            <h3>🛡️ Pengawas</h3>
            <p className="muted">Kelola ujian, bank soal, peserta, dan hasil penilaian.</p>
            <Link className="btn" href="/pengawas">Masuk Pengawas</Link>
          </div>
          <div className="card">
            <h3>⚙️ Administrator</h3>
            <p className="muted">Pengelolaan data dasar sekolah dan akun pengguna.</p>
            <Link className="btn" href="/admin">Masuk Admin</Link>
          </div>
        </div>
      </main>
      <footer className="footer">© SD Negeri 003 Batam Kota · SUMATIF ONLINE</footer>
    </>
  );
}
