import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";
import { DEMO_PASSWORD } from "@/lib/auth";

export const metadata: Metadata = { title: "Ingresar" };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const demo = !process.env.ADMIN_PASSWORD?.trim();
  return (
    <main className="page center">
      <div className="card login">
        <h1>Panel del negocio</h1>
        <p className="muted">Ingresa la contraseña para ver y gestionar las reservas.</p>
        {demo && <p className="hint">Demo: la contraseña es <code>{DEMO_PASSWORD}</code></p>}
        <LoginForm next={next?.startsWith("/") ? next : "/admin"} />
      </div>
    </main>
  );
}
