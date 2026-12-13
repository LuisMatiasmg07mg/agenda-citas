import { describe, expect, it } from "vitest";
import { bookAppointment, SlotTakenError, SlotUnavailableError } from "@/lib/booking-service";
import { MemoryRepository } from "@/lib/db/memory";
import { bookingInput } from "@/lib/validation";

// Martes 16 de junio de 2026; "ahora" es el lunes anterior.
const NOW = new Date("2026-06-15T12:00:00Z");
const input = (start: string, serviceId = "masaje") =>
  bookingInput.parse({ serviceId, date: "2026-06-16", start, customerName: "Ana Pérez", email: "ana@mail.cl", phone: "+56912345678" });

describe("bookAppointment", () => {
  it("guarda la reserva con la hora de término según la duración del servicio", async () => {
    const repo = new MemoryRepository();
    const b = await bookAppointment(repo, input("10:00"), NOW);
    expect(b).toMatchObject({ start: "10:00", end: "11:00", status: "confirmed" });
    expect(await repo.listByDate("2026-06-16")).toHaveLength(1);
  });

  it("rechaza una hora que ya no está disponible", async () => {
    const repo = new MemoryRepository();
    await bookAppointment(repo, input("10:00"), NOW);
    await expect(bookAppointment(repo, input("10:30", "control"), NOW)).rejects.toBeInstanceOf(SlotUnavailableError);
  });

  it("rechaza horas fuera del horario de atención", async () => {
    await expect(bookAppointment(new MemoryRepository(), input("13:30"), NOW)).rejects.toBeInstanceOf(SlotUnavailableError);
  });

  it("de dos solicitudes simultáneas a la misma hora, solo una gana", async () => {
    const repo = new MemoryRepository();
    const results = await Promise.allSettled([bookAppointment(repo, input("15:00"), NOW), bookAppointment(repo, input("15:00"), NOW)]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const rejected = results.find((r) => r.status === "rejected") as PromiseRejectedResult;
    expect(rejected.reason).toBeInstanceOf(SlotTakenError);
  });

  it("una reserva cancelada libera la hora", async () => {
    const repo = new MemoryRepository();
    const b = await bookAppointment(repo, input("10:00"), NOW);
    await repo.cancel(b.id);
    await expect(bookAppointment(repo, input("10:00"), NOW)).resolves.toMatchObject({ start: "10:00" });
  });
});
