"use client";

import { useState, FormEvent } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const cleanUser = username.trim().toLowerCase();
      const email = cleanUser.includes("@") ? cleanUser : `${cleanUser}@sd003.local`;

      const cred = await signInWithEmailAndPassword(auth, email, password);
      const snap = await getDoc(doc(db, "profiles", cred.user.uid));

      if (!snap.exists()) {
        setError("Profil pengguna belum terdaftar di Firestore.");
        setLoading(false);
        return;
      }

      const role = snap.data().role;
      if (role === "admin") {
        router.push("/admin");
      } else if (role === "teacher") {
        router.push("/pengawas");
      } else {
        router.push("/peserta");
      }
    } catch {
      setError("Username/email atau kata sandi salah.");
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow border border-slate-200">
        <h1 className="text-xl font-bold text-center">Sumatif Online</h1>
        <p className="text-sm text-slate-500 text-center mt-1">
          SD Negeri 003 Batam Kota
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="contoh: admin"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Kata Sandi</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </div>
    </main>
  );
}
