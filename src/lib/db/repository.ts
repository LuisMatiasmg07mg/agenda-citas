import type { Booking, NewBooking } from "../types";

export class SlotTakenError extends Error {
  constructor() { super("Ese horario acaba de ser reservado. Elige otro."); }
}

export interface BookingRepository {
  listByDate(date: string): Promise<Booking[]>;
  listFrom(date: string): Promise<Booking[]>;
  /** Crea la reserva solo si no se cruza con otra confirmada; si no, lanza SlotTakenError. */
  create(input: NewBooking & { end: string }): Promise<Booking>;
  cancel(id: string): Promise<Booking | null>;
}
