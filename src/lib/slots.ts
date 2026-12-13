import { BUSINESS } from "./business";
import { addDays, fromMinutes, nowIn, toMinutes, weekday } from "./time";
import type { Booking } from "./types";

type Options = {
  hours?: Record<number, [string, string][]>;
  stepMin?: number;
  minNoticeMin?: number;
  windowDays?: number;
  timeZone?: string;
};

/** Dos intervalos [a, b) y [c, d) se cruzan si a < d y c < b. */
export const overlaps = (aStart: number, aEnd: number, bStart: number, bEnd: number) => aStart < bEnd && bStart < aEnd;

/**
 * Horas de inicio disponibles para un servicio en una fecha.
 * Una hora es válida si la cita completa cabe dentro de un tramo de atención,
 * no se cruza con otra reserva confirmada y respeta la antelación mínima.
 */
export function availableSlots(
  date: string,
  durationMin: number,
  bookings: Pick<Booking, "date" | "start" | "end" | "status">[],
  now: Date = new Date(),
  opts: Options = {},
): string[] {
  const {
    hours = BUSINESS.hours, stepMin = BUSINESS.slotStepMin, minNoticeMin = BUSINESS.minNoticeMin,
    windowDays = BUSINESS.bookingWindowDays, timeZone = BUSINESS.timeZone,
  } = opts;

  const today = nowIn(timeZone, now);
  if (date < today.date || date > addDays(today.date, windowDays)) return [];

  const taken = bookings
    .filter((b) => b.date === date && b.status === "confirmed")
    .map((b) => [toMinutes(b.start), toMinutes(b.end)] as const);
  const earliest = date === today.date ? today.minutes + minNoticeMin : -1;

  const slots: string[] = [];
  for (const [open, close] of hours[weekday(date)] ?? []) {
    for (let start = toMinutes(open); start + durationMin <= toMinutes(close); start += stepMin) {
      const end = start + durationMin;
      if (start < earliest) continue;
      if (taken.some(([s, e]) => overlaps(start, end, s, e))) continue;
      slots.push(fromMinutes(start));
    }
  }
  return slots;
}
