import { NextResponse } from "next/server";
import { getService } from "@/lib/business";
import { getRepository } from "@/lib/db";
import { availableSlots } from "@/lib/slots";
import { isValidDate } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") ?? "";
  const service = getService(searchParams.get("service") ?? "");
  if (!isValidDate(date) || !service) {
    return NextResponse.json({ error: "Parámetros date y service requeridos" }, { status: 400 });
  }
  const bookings = await getRepository().listByDate(date);
  return NextResponse.json({ date, serviceId: service.id, slots: availableSlots(date, service.durationMin, bookings) });
}
