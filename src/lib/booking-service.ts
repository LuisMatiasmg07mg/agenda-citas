import { getService } from "./business";
import type { BookingRepository } from "./db/repository";
import { SlotTakenError } from "./db/repository";
import { availableSlots } from "./slots";
import { fromMinutes, toMinutes } from "./time";
import type { BookingInput } from "./validation";

export class SlotUnavailableError extends Error {
  constructor() { super("Ese horario no está disponible. Elige otro."); }
}

/** Reglas de negocio de una reserva: el horario debe estar entre los disponibles y no cruzarse con otra. */
export async function bookAppointment(repo: BookingRepository, input: BookingInput, now = new Date()) {
  const service = getService(input.serviceId)!;
  const sameDay = await repo.listByDate(input.date);
  if (!availableSlots(input.date, service.durationMin, sameDay, now).includes(input.start)) {
    throw new SlotUnavailableError();
  }
  const end = fromMinutes(toMinutes(input.start) + service.durationMin);
  return repo.create({ ...input, end });
}

export { SlotTakenError };
