import { describe, expect, it } from "vitest";
import { bookingInput } from "@/lib/validation";
import { isValidDate } from "@/lib/time";

const valid = { serviceId: "control", date: "2026-06-16", start: "09:00", customerName: "Ana Pérez", email: "ANA@Mail.cl ", phone: "+56 9 1234 5678" };

describe("bookingInput", () => {
  it("acepta una reserva válida y normaliza el email", () => {
    const r = bookingInput.parse(valid);
    expect(r.email).toBe("ana@mail.cl");
    expect(r.notes).toBe("");
  });

  it.each([
    ["serviceId", "no-existe"], ["date", "2026-02-30"], ["start", "25:00"],
    ["customerName", "A"], ["email", "ana@"], ["phone", "123"],
  ])("rechaza %s = %s", (key, value) => {
    const r = bookingInput.safeParse({ ...valid, [key]: value });
    expect(r.success).toBe(false);
    if (!r.success) expect(Object.keys(r.error.flatten().fieldErrors)).toContain(key);
  });
});

describe("isValidDate", () => {
  it("rechaza fechas imposibles", () => {
    expect(isValidDate("2026-02-29")).toBe(false);
    expect(isValidDate("2028-02-29")).toBe(true);
  });
});
