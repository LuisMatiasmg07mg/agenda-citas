import postgres from "postgres";
import { SERVICES } from "../business";
import { addDays, fromMinutes, nowIn, toMinutes } from "../time";
import { BUSINESS } from "../business";
import type { Booking } from "../types";
import { MemoryRepository } from "./memory";
import { PostgresRepository } from "./postgres";
import type { BookingRepository } from "./repository";

/** Unas reservas de ejemplo para que el modo demo no se vea vacío. */
function demoSeed(): Booking[] {
  const today = nowIn(BUSINESS.timeZone).date;
  const people = [
    ["Camila Rojas", "camila@example.com"], ["Diego Muñoz", "diego@example.com"],
    ["Valentina Soto", "vale@example.com"], ["Matías Pérez", "matias@example.com"],
  ];
  const plan: [number, string, number][] = [[1, "10:00", 0], [1, "15:00", 1], [2, "09:30", 2], [3, "11:00", 3], [3, "16:00", 1]];
  return plan.map(([offset, start, i], n) => {
    const service = SERVICES[n % SERVICES.length];
    return {
      id: `demo-${n}`, serviceId: service.id, date: addDays(today, offset), start,
      end: fromMinutes(toMinutes(start) + service.durationMin), customerName: people[i][0], email: people[i][1],
      phone: "+56 9 5555 0000", notes: "", status: "confirmed", createdAt: new Date().toISOString(),
    };
  });
}

const globalForRepo = globalThis as unknown as { repo?: BookingRepository };

export function getRepository(): BookingRepository {
  if (!globalForRepo.repo) {
    const url = process.env.DATABASE_URL;
    globalForRepo.repo = url
      ? new PostgresRepository(postgres(url, { max: 5, ssl: url.includes("localhost") ? false : "require" }))
      : new MemoryRepository(demoSeed());
  }
  return globalForRepo.repo;
}

export const isDemoMode = () => !process.env.DATABASE_URL;
