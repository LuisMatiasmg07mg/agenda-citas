import { execFileSync } from "node:child_process";
import postgres from "postgres";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PostgresRepository } from "@/lib/db/postgres";
import { SlotTakenError } from "@/lib/db/repository";

// Pruebas de integración: solo corren si hay una base de datos (en CI se levanta un servicio Postgres).
const url = process.env.DATABASE_URL;

describe.skipIf(!url)("PostgresRepository", () => {
  const sql = postgres(url ?? "", { onnotice: () => {} });
  const repo = new PostgresRepository(sql);
  const base = { serviceId: "masaje", date: "2030-01-08", customerName: "Ana", email: "a@b.cl", phone: "+56911112222", notes: "" };

  beforeAll(() => { execFileSync("node", ["scripts/migrate.mjs"], { env: process.env }); });
  beforeEach(async () => { await sql`delete from bookings`; });
  afterAll(async () => { await sql`delete from bookings`; await sql.end(); });

  it("la base de datos impide reservas que se cruzan, incluso simultáneas", async () => {
    const results = await Promise.allSettled([
      repo.create({ ...base, start: "10:00", end: "11:00" }),
      repo.create({ ...base, start: "10:30", end: "11:30" }),
    ]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect((results.find((r) => r.status === "rejected") as PromiseRejectedResult).reason).toBeInstanceOf(SlotTakenError);
  });

  it("permite reservas contiguas y reutilizar una hora cancelada", async () => {
    const first = await repo.create({ ...base, start: "10:00", end: "11:00" });
    await expect(repo.create({ ...base, start: "11:00", end: "11:30" })).resolves.toMatchObject({ start: "11:00", end: "11:30" });
    await repo.cancel(first.id);
    await expect(repo.create({ ...base, start: "10:00", end: "10:45" })).resolves.toMatchObject({ status: "confirmed" });
    expect((await repo.listByDate(base.date)).map((b) => b.status)).toEqual(["cancelled", "confirmed", "confirmed"]);
  });

  it("cancelar un id inexistente devuelve null", async () => {
    expect(await repo.cancel("no-es-uuid")).toBeNull();
    expect(await repo.cancel("00000000-0000-0000-0000-000000000000")).toBeNull();
  });
});
