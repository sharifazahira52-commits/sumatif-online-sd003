"use client";
import { useState, useEffect } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, User } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import Logout from "@/components/Logout";

type ExamItem = {
  id: string;
  title: string;
  subject_name?: string;
  duration_minutes: number;
  token: string;
};

export default function PortalPeserta() {
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) loadExams();
    });
    return () => unsub();
  }, []);

  async function loadExams() {
    try {
      const q = query(collection(db, "exams"), where("is_published", "==", true));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as ExamItem));
      setExams(list);
    } catch {
      setError("Gagal memuat daftar ujian.");
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const email = username.includes("@") ? username.trim() : `${username.trim()}@sd003.local`;
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      setError("Login gagal! Periksa nomor peserta atau password.");
    }
  }

  if (!user) {
    return (
      <main className="wrap" style={{ maxWidth: 420, marginTop: 60 }}>
        <div className="card">
          <h2>🧑‍🎓 Login Peserta Ujian</h2>
          <form onSubmit={handleLogin}>
            <div className="field">
              <label>Nomor Peserta / Username</label>
              <input value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="Contoh: 003101" />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {error && <p className="error">{error}</p>}
            <button type="submit" style={{ width: "100%" }}>Masuk Ujian</button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <>
      <header className="top row">
        <div className="brand">🎓 Portal Peserta — SD Negeri 003 Batam Kota</div>
        <Logout />
      </header>
      <main className="wrap">
        <h2>Daftar Ujian Tersedia</h2>
        {error && <p className="error">{error}</p>}
        <div className="grid">
          {exams.length === 0 ? (
            <p className="muted">Belum ada ujian yang dipublikasikan.</p>
          ) : (
            exams.map((ex) => (
              <div className="card" key={ex.id}>
                <span className="pill">{ex.subject_name || "Mata Pelajaran"}</span>
                <h3 style={{ marginTop: 10 }}>{ex.title}</h3>
                <p className="muted">Durasi: {ex.duration_minutes} menit</p>
                <button
                  onClick={() => {
                    const inputToken = prompt("Masukkan token ujian dari pengawas:");
                    if (inputToken && inputToken.trim().toUpperCase() === ex.token) {
                      alert("Token cocok! Siap mengerjakan soal.");
                    } else if (inputToken !== null) {
                      alert("Token tidak sesuai. Hubungi pengawas ruang.");
                    }
                  }}
                >
                  Mulai Kerjakan
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </>
  );
}
