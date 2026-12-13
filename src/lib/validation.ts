import { z } from "zod";
import { getService } from "./business";
import { isValidDate } from "./time";

export const bookingInput = z.object({
  serviceId: z.string().refine((id) => !!getService(id), "Servicio no válido"),
  date: z.string().refine(isValidDate, "Fecha no válida"),
  start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Hora no válida"),
  customerName: z.string().trim().min(2, "Escribe tu nombre").max(80),
  email: z.string().trim().toLowerCase().email("Email no válido").max(120),
  phone: z.string().trim().regex(/^\+?[\d\s()-]{8,20}$/, "Teléfono no válido"),
  notes: z.string().trim().max(500).optional().default(""),
});

export type BookingInput = z.infer<typeof bookingInput>;

export const statusInput = z.object({ status: z.literal("cancelled") });
