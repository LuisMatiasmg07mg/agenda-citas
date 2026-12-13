"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CancelButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function cancel() {
    if (!confirm(`¿Cancelar la reserva de ${name}? La hora quedará libre.`)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "cancelled" }),
    });
    setBusy(false);
    if (res.ok) router.refresh(); else alert("No se pudo cancelar. Intenta de nuevo.");
  }

  return <button className="btn btn-small btn-danger" onClick={cancel} disabled={busy}>{busy ? "Cancelando…" : "Cancelar"}</button>;
}

export function LogoutButton() {
  const router = useRouter();
  return (
    <button className="link" onClick={async () => { await fetch("/api/logout", { method: "POST" }); router.replace("/login"); }}>
      Salir
    </button>
  );
}
