"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  const router = useRouter();
  const auth = useAuth();

  useEffect(() => {
    if (!auth.ready) return;
    if (auth.token) {
      router.replace("/dashboard");
    } else {
      router.replace("/auth");
    }
  }, [auth.ready, auth.token, router]);

  return (
    <div className="flex min-h-screen items-center justify-center text-slate-700">
      <div className="rounded-2xl bg-white/80 px-6 py-4 shadow-sm shadow-slate-200 backdrop-blur">
        Redirecting...
      </div>
    </div>
  );
}
