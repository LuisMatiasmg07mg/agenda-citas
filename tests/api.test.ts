import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRepository } from "@/lib/db/memory";
import { addDays, nowIn, weekday } from "@/lib/time";

const repo = new MemoryRepository();
vi.mock("@/lib/db", () => ({ getRepository: () => repo, isDemoMode: () => true }));

const { GET: availability } = await import("@/app/api/availability/route");
const { POST: createBooking } = await import("@/app/api/bookings/route");
const { POST: login } = await import("@/app/api/login/route");

// Próximo martes (siempre abierto de 09:00 a 13:00 y nunca es "hoy").
const today = nowIn("America/Santiago").date;
let tuesday = addDays(today, 1);
while (weekday(tuesday) !== 2) tuesday = addDays(tuesday, 1);

const post = (url: string, body: unknown) =>
  new Request(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const body = { serviceId: "control", date: tuesday, start: "09:00", customerName: "Ana Pérez", email: "ana@mail.cl", phone: "+56912345678" };

describe("API", () => {
  beforeEach(async () => {
    for (const b of await repo.listByDate(tuesday)) await repo.cancel(b.id);
  });

  it("GET /api/availability valida los parámetros", async () => {
    const res = await availability(new Request("http://x/api/availability?date=mal&service=control"));
    expect(res.status).toBe(400);
  });

  it("POST /api/bookings crea la reserva y la hora deja de estar disponible", async () => {
    const res = await createBooking(post("http://x/api/bookings", body));
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ start: "09:00", end: "09:30" });

    const slots = (await (await availability(new Request(`http://x/api/availability?date=${tuesday}&service=control`))).json()).slots;
    expect(slots).not.toContain("09:00");
    expect(slots).toContain("09:30");
  });

  it("POST /api/bookings responde 409 si la hora está tomada", async () => {
    await createBooking(post("http://x/api/bookings", body));
    const res = await createBooking(post("http://x/api/bookings", { ...body, email: "otra@mail.cl" }));
    expect(res.status).toBe(409);
  });

  it("POST /api/bookings responde 422 con los campos inválidos", async () => {
    const res = await createBooking(post("http://x/api/bookings", { ...body, email: "no-es-email" }));
    expect(res.status).toBe(422);
    expect((await res.json()).fields).toHaveProperty("email");
  });

  it("POST /api/login solo crea la sesión con la contraseña correcta", async () => {
    expect((await login(post("http://x/api/login", { password: "otra" }))).status).toBe(401);
    const ok = await login(post("http://x/api/login", { password: "demo1234" }));
    expect(ok.status).toBe(200);
    expect(ok.headers.get("set-cookie")).toMatch(/agenda_admin=.+HttpOnly/i);
  });

  it("ignora espacios y saltos de línea alrededor de la contraseña configurada", async () => {
    process.env.ADMIN_PASSWORD = "clave-segura-123\n";
    try {
      expect((await login(post("http://x/api/login", { password: "clave-segura-123" }))).status).toBe(200);
      expect((await login(post("http://x/api/login", { password: " clave-segura-123 " }))).status).toBe(200);
      expect((await login(post("http://x/api/login", { password: "otra" }))).status).toBe(401);
    } finally {
      delete process.env.ADMIN_PASSWORD;
    }
  });
});
