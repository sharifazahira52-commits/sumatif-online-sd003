"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, User } from "firebase/auth";
import { addDoc, collection, doc, getDocs, orderBy, query, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import Logout from "@/components/Logout";

type Subject = { id: string; name: string };
type Profile = {
  id: string;
  username: string;
  full_name: string;
  role: "admin" | "teacher" | "student";
  class_name: string;
};

export default function PortalAdmin() {
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const [subjectName, setSubjectName] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);

  // Form tambah profil dari UID Firebase Auth
  const [newUid, setNewUid] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newFullName, setNewFullName] = useState("");
  const [newRole, setNewRole] = useState<"student" | "teacher" | "admin">("student");
  const [newClass, setNewClass] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) loadAdminData();
    });
    return () => unsub();
  }, []);

  async function loadAdminData() {
    setError("");
    try {
      const subjSnap = await getDocs(query(collection(db, "subjects"), orderBy("name")));
      setSubjects(subjSnap.docs.map((d) => ({ id: d.id, name: d.data().name as string })));

      const profSnap = await getDocs(collection(db, "profiles"));
      setProfiles(
        profSnap.docs.map((d) => ({
          id: d.id,
          username: d.data().username || "",
          full_name: d.data().full_name || "",
          role: d.data().role || "student",
          class_name: d.data().class_name || "",
        }))
      );
    } catch {
      setError("Akses ditolak. Pastikan dokumen profil Anda di koleksi 'profiles' memiliki role 'admin'.");
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const email = username.includes("@") ? username.trim() : `${username.trim()}@sd003.local`;
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      setError("Login gagal! Periksa akun admin.");
    }
  }

  async function handleAddSubject(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    const cleanName = subjectName.trim();
    if (!cleanName) return;

    try {
      await addDoc(collection(db, "subjects"), { name: cleanName });
      setStatusMsg(`Mata pelajaran "${cleanName}" berhasil ditambahkan.`);
      setSubjectName("");
      loadAdminData();
    } catch (err: any) {
      setError("Gagal menambah mapel: " + (err?.message || "Periksa izin Firestore."));
    }
  }

  async function handleCreateProfile(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    if (!newUid.trim()) return;

    try {
      await setDoc(doc(db, "profiles", newUid.trim()), {
        username: newUsername.trim(),
        full_name: newFullName.trim(),
        role: newRole,
        class_name: newClass.trim(),
      });
      setStatusMsg(`Profil "${newFullName || newUsername}" berhasil disimpan.`);
      setNewUid("");
      setNewUsername("");
      setNewFullName("");
      setNewClass("");
      loadAdminData();
    } catch (err: any) {
      setError("Gagal menyimpan profil: " + (err?.message || "Periksa izin Firestore."));
    }
  }

  async function handleUpdateProfile(p: Profile) {
    setError("");
    setStatusMsg("");
    try {
      await updateDoc(doc(db, "profiles", p.id), {
        full_name: p.full_name,
        role: p.role,
        class_name: p.class_name,
      });
      setStatusMsg(`Profil "${p.username || p.full_name}" berhasil diperbarui.`);
      loadAdminData();
    } catch (err: any) {
      setError("Gagal memperbarui profil: " + (err?.message || "Periksa izin Firestore."));
    }
  }

  function updateLocalProfile(id: string, field: keyof Profile, value: string) {
    setProfiles((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  }

  if (!user) {
    return (
      <main className="wrap" style={{ maxWidth: 420, marginTop: 60 }}>
        <div className="card">
          <h2>⚙️ Login Administrator</h2>
          <form onSubmit={handleLogin}>
            <div className="field">
              <label>Username / Email Admin</label>
              <input value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="admin" />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {error && <p className="error">{error}</p>}
            <button type="submit" style={{ width: "100%" }}>Masuk Admin</button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <>
      <header className="top row">
        <div className="brand">⚙️ Portal Administrator — SD Negeri 003 Batam Kota</div>
        <Logout />
      </header>
      <main className="wrap">
        {statusMsg && <p className="success"><strong>{statusMsg}</strong></p>}
        {error && <p className="error"><strong>{error}</strong></p>}

        <div className="grid">
          <section className="card">
            <h3>📚 Tambah Mata Pelajaran</h3>
            <form onSubmit={handleAddSubject}>
              <div className="field">
                <label>Nama Mata Pelajaran</label>
                <input value={subjectName} onChange={(e) => setSubjectName(e.target.value)} required placeholder="Contoh: Matematika" />
              </div>
              <button type="submit">Tambah Mapel</button>
            </form>
          </section>

          <section className="card">
            <h3>🗂️ Daftar Mata Pelajaran</h3>
            {subjects.length === 0 ? (
              <p className="muted">Belum ada mata pelajaran.</p>
            ) : (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                {subjects.map((s) => (
                  <span key={s.id} className="pill">{s.name}</span>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="card" style={{ marginTop: 20 }}>
          <h3>➕ Daftarkan Profil dari UID Firebase Auth</h3>
          <form onSubmit={handleCreateProfile} className="grid">
            <div className="field">
              <label>User UID (dari Firebase Auth)</label>
              <input value={newUid} onChange={(e) => setNewUid(e.target.value)} required placeholder="Tempel User UID" />
            </div>
            <div className="field">
              <label>Username / No. Peserta</label>
              <input value={newUsername} onChange={(e) => setNewUsername(e.target.value)} required placeholder="003101" />
            </div>
            <div className="field">
              <label>Nama Lengkap</label>
              <input value={newFullName} onChange={(e) => setNewFullName(e.target.value)} required placeholder="Nama Siswa / Guru" />
            </div>
            <div className="field">
              <label>Kelas</label>
              <input value={newClass} onChange={(e) => setNewClass(e.target.value)} placeholder="6A" />
            </div>
            <div className="field">
              <label>Peran</label>
              <select value={newRole} onChange={(e) => setNewRole(e.target.value as Profile["role"])}>
                <option value="student">student</option>
                <option value="teacher">teacher</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div className="field" style={{ alignSelf: "end" }}>
              <button type="submit">Simpan Profil</button>
            </div>
          </form>
        </section>

        <section className="card" style={{ marginTop: 20 }}>
          <h3>👥 Daftar Profil Pengguna</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Nama Lengkap</th>
                <th>Kelas</th>
                <th>Peran</th>
                <th>Simpan</th>
              </tr>
            </thead>
            <tbody>
              {profiles.length === 0 ? (
                <tr><td colSpan={5} className="muted">Belum ada profil pengguna.</td></tr>
              ) : (
                profiles.map((p) => (
                  <tr key={p.id}>
                    <td>{p.username || "-"}</td>
                    <td><input value={p.full_name} onChange={(e) => updateLocalProfile(p.id, "full_name", e.target.value)} /></td>
                    <td><input value={p.class_name} placeholder="6A" onChange={(e) => updateLocalProfile(p.id, "class_name", e.target.value)} /></td>
                    <td>
                      <select value={p.role} onChange={(e) => updateLocalProfile(p.id, "role", e.target.value as Profile["role"])}>
                        <option value="student">student</option>
                        <option value="teacher">teacher</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td><button className="secondary" onClick={() => handleUpdateProfile(p)}>Simpan</button></td>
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
