"use client";
import { useEffect, useState } from "react";
import mammoth from "mammoth";
import { onAuthStateChanged, signInWithEmailAndPassword, User } from "firebase/auth";
import { addDoc, collection, doc, getDocs, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import Logout from "@/components/Logout";

type Subject = { id: string; name: string };
type Exam = {
  id: string;
  title: string;
  subject_name: string;
  duration_minutes: number;
  token: string;
  is_published: boolean;
};

export default function PortalPengawas() {
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);

  const [title, setTitle] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [duration, setDuration] = useState(60);
  const [token, setToken] = useState("");
  const [docxPreview, setDocxPreview] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) loadData();
    });
    return () => unsub();
  }, []);

  async function loadData() {
    try {
      const subjSnap = await getDocs(query(collection(db, "subjects"), orderBy("name")));
      const subjList = subjSnap.docs.map((d) => ({ id: d.id, name: d.data().name as string }));
      setSubjects(subjList);
      if (subjList.length > 0 && !subjectName) setSubjectName(subjList[0].name);

      const exSnap = await getDocs(query(collection(db, "exams"), orderBy("created_at", "desc")));
      const exList = exSnap.docs.map((d) => ({ id: d.id, ...d.data() } as Exam));
      setExams(exList);
    } catch {
      setError("Gagal memuat data. Pastikan akun ini terdaftar sebagai teacher atau admin di Firestore.");
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const email = username.includes("@") ? username.trim() : `${username.trim()}@sd003.local`;
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      setError("Login gagal! Periksa akun guru/pengawas.");
    }
  }

  async function handleCreateExam(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    if (!user || !subjectName) {
      setError("Pastikan mata pelajaran sudah dipilih.");
      return;
    }

    const cleanToken = token.trim().toUpperCase() || Math.random().toString(36).substring(2, 8).toUpperCase();
    try {
      await addDoc(collection(db, "exams"), {
        title: title.trim(),
        subject_name: subjectName,
        duration_minutes: Number(duration),
        token: cleanToken,
        created_by: user.uid,
        is_published: false,
        created_at: serverTimestamp(),
      });
      setStatusMsg(`Ujian berhasil dibuat dengan token: ${cleanToken}`);
      setTitle("");
      setToken("");
      loadData();
    } catch (err: any) {
      setError("Gagal membuat ujian: " + (err?.message || "Periksa izin Firestore."));
    }
  }

  async function togglePublish(exam: Exam) {
    try {
      await updateDoc(doc(db, "exams", exam.id), {
        is_published: !exam.is_published,
      });
      loadData();
    } catch {
      setError("Gagal mengubah status publikasi.");
    }
  }

  async function handleDocxUpload(e: React.ChangeEvent<HTMLInputElement>) {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      setDocxPreview(result.value.trim() || "File kosong atau tidak ada teks yang terbaca.");
    } catch {
      setError("Gagal membaca file .docx. Pastikan format file Word benar.");
    }
  }

  if (!user) {
    return (
      <main className="wrap" style={{ maxWidth: 420, marginTop: 60 }}>
        <div className="card">
          <h2>🛡️ Login Pengawas / Guru</h2>
          <form onSubmit={handleLogin}>
            <div className="field">
              <label>Username / Email</label>
              <input value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="Contoh: guru01" />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {error && <p className="error">{error}</p>}
            <button type="submit" style={{ width: "100%" }}>Masuk Pengawas</button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <>
      <header className="top row">
        <div className="brand">🛡️ Portal Pengawas — SD Negeri 003 Batam Kota</div>
        <Logout />
      </header>
      <main className="wrap">
        {statusMsg && <p className="success"><strong>{statusMsg}</strong></p>}
        {error && <p className="error"><strong>{error}</strong></p>}
        <div className="grid">
          <section className="card">
            <h3>📝 Buat Ujian Baru</h3>
            <form onSubmit={handleCreateExam}>
              <div className="field">
                <label>Judul Ujian</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Sumatif Tengah Semester 1" />
              </div>
              <div className="field">
                <label>Mata Pelajaran</label>
                <select value={subjectName} onChange={(e) => setSubjectName(e.target.value)} required>
                  {subjects.length === 0 ? (
                    <option value="">Belum ada mapel (buat di Admin)</option>
                  ) : (
                    subjects.map((s) => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))
                  )}
                </select>
              </div>
              <div className="field">
                <label>Durasi (menit)</label>
                <input type="number" min={5} max={240} value={duration} onChange={(e) => setDuration(Number(e.target.value))} required />
              </div>
              <div className="field">
                <label>Token Ujian (opsional)</label>
                <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Contoh: SD003A" />
              </div>
              <button type="submit" disabled={subjects.length === 0}>Simpan Ujian</button>
            </form>
          </section>

          <section className="card">
            <h3>📄 Pratinjau Impor Soal Word (.docx)</h3>
            <p className="muted">Unggah file .docx untuk memeriksa hasil ekstraksi teks sebelum dimasukkan ke bank soal.</p>
            <div className="field">
              <input type="file" accept=".docx" onChange={handleDocxUpload} />
            </div>
            {docxPreview && (
              <div className="field">
                <label>Hasil Ekstraksi Teks</label>
                <textarea rows={9} value={docxPreview} readOnly />
              </div>
            )}
          </section>
        </div>

        <section className="card" style={{ marginTop: 20 }}>
          <h3>📋 Daftar Ujian</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Judul</th>
                <th>Mapel</th>
                <th>Durasi</th>
                <th>Token</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {exams.length === 0 ? (
                <tr><td colSpan={6} className="muted">Belum ada data ujian.</td></tr>
              ) : (
                exams.map((ex) => (
                  <tr key={ex.id}>
                    <td><strong>{ex.title}</strong></td>
                    <td>{ex.subject_name || "-"}</td>
                    <td>{ex.duration_minutes} menit</td>
                    <td><span className="pill">{ex.token}</span></td>
                    <td>{ex.is_published ? "Dipublikasikan" : "Draf"}</td>
                    <td>
                      <button className="secondary" onClick={() => togglePublish(ex)}>
                        {ex.is_published ? "Tutup" : "Publikasikan"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
