"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    const res = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    setSending(false);
    if (res.ok) { router.replace(next); router.refresh(); }
    else setError("Contraseña incorrecta.");
  }

  return (
    <form onSubmit={submit} className="form">
      <div className="field">
        <label htmlFor="pw">Contraseña</label>
        <input id="pw" type="password" autoComplete="current-password" value={password}
               aria-invalid={!!error || undefined} aria-describedby={error ? "pw-err" : undefined}
               onChange={(e) => { setPassword(e.target.value); setError(""); }} required />
        {error && <p id="pw-err" className="error">{error}</p>}
      </div>
      <button className="btn btn-primary" disabled={sending || !password}>{sending ? "Ingresando…" : "Ingresar"}</button>
    </form>
  );
}
