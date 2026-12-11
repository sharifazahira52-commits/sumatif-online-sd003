"use client";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function Logout() {
  const r = useRouter();
  return (
    <button
      className="secondary"
      onClick={async () => {
        await signOut(auth);
        r.push("/");
      }}
    >
      Keluar
    </button>
  );
}
