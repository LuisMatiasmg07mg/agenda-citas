import { randomUUID } from "node:crypto";
import { overlaps } from "../slots";
import { toMinutes } from "../time";
import type { Booking, NewBooking } from "../types";
import { SlotTakenError, type BookingRepository } from "./repository";

/** Implementación en memoria: se usa en tests y cuando no hay DATABASE_URL (modo demo). */
export class MemoryRepository implements BookingRepository {
  private bookings: Booking[] = [];

  constructor(seed: Booking[] = []) { this.bookings = [...seed]; }

  async listByDate(date: string) {
    return this.bookings.filter((b) => b.date === date).sort((a, b) => a.start.localeCompare(b.start));
  }

  async listFrom(date: string) {
    return this.bookings
      .filter((b) => b.date >= date)
      .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
  }

  async create(input: NewBooking & { end: string }) {
    // Node ejecuta esto sin interrupciones entre la verificación y la inserción, así que no hay carrera.
    const clash = this.bookings.some((b) =>
      b.date === input.date && b.status === "confirmed" &&
      overlaps(toMinutes(input.start), toMinutes(input.end), toMinutes(b.start), toMinutes(b.end)));
    if (clash) throw new SlotTakenError();
    const booking: Booking = { ...input, id: randomUUID(), status: "confirmed", createdAt: new Date().toISOString() };
    this.bookings.push(booking);
    return booking;
  }

  async cancel(id: string) {
    const b = this.bookings.find((x) => x.id === id);
    if (!b) return null;
    b.status = "cancelled";
    return b;
  }
}
