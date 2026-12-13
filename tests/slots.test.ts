import { describe, expect, it } from "vitest";
import { availableSlots, overlaps } from "@/lib/slots";

// Lunes 15 de junio de 2026, 08:00 en Santiago (UTC-4) = 12:00 UTC.
const NOW = new Date("2026-06-15T12:00:00Z");
const MONDAY = "2026-06-15";
const TUESDAY = "2026-06-16";
const opts = {
  hours: { 1: [["09:00", "12:00"]], 2: [["09:00", "11:00"], ["14:00", "15:00"]] } as Record<number, [string, string][]>,
  stepMin: 30, minNoticeMin: 60, windowDays: 14, timeZone: "America/Santiago",
};
const booking = (date: string, start: string, end: string, status: "confirmed" | "cancelled" = "confirmed") => ({ date, start, end, status });

describe("overlaps", () => {
  it("considera intervalos semiabiertos: terminar a las 10 y empezar a las 10 no se cruza", () => {
    expect(overlaps(540, 600, 600, 660)).toBe(false);
    expect(overlaps(540, 601, 600, 660)).toBe(true);
  });
});

describe("availableSlots", () => {
  it("genera horas solo dentro de los tramos y donde cabe la cita completa", () => {
    expect(availableSlots(TUESDAY, 60, [], NOW, opts)).toEqual(["09:00", "09:30", "10:00", "14:00"]);
  });

  it("respeta la antelación mínima en el día de hoy", () => {
    // Son las 08:00: con 60 min de antelación, la primera hora posible es 09:00.
    const at0830 = new Date("2026-06-15T12:30:00Z");
    expect(availableSlots(MONDAY, 30, [], at0830, opts)[0]).toBe("09:30");
  });

  it("descarta horas que se cruzan con reservas confirmadas", () => {
    const slots = availableSlots(TUESDAY, 60, [booking(TUESDAY, "09:30", "10:00")], NOW, opts);
    expect(slots).toEqual(["10:00", "14:00"]);
  });

  it("ignora las reservas canceladas y las de otros días", () => {
    const slots = availableSlots(TUESDAY, 60, [booking(TUESDAY, "09:00", "11:00", "cancelled"), booking(MONDAY, "09:00", "11:00")], NOW, opts);
    expect(slots).toHaveLength(4);
  });

  it("no ofrece días cerrados, pasados ni fuera de la ventana de reserva", () => {
    expect(availableSlots("2026-06-14", 30, [], NOW, opts)).toEqual([]); // domingo (y pasado)
    expect(availableSlots("2026-06-17", 30, [], NOW, opts)).toEqual([]); // miércoles sin horario en opts
    expect(availableSlots("2026-07-20", 30, [], NOW, opts)).toEqual([]); // fuera de 14 días
  });
});
