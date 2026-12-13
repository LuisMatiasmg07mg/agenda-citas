import { NextResponse } from "next/server";
import { bookAppointment, SlotTakenError, SlotUnavailableError } from "@/lib/booking-service";
import { getRepository } from "@/lib/db";
import { bookingInput } from "@/lib/validation";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = bookingInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos no válidos", fields: parsed.error.flatten().fieldErrors }, { status: 422 });
  }
  try {
    const b = await bookAppointment(getRepository(), parsed.data);
    // Solo se devuelve lo necesario para la confirmación.
    return NextResponse.json(
      { id: b.id, serviceId: b.serviceId, date: b.date, start: b.start, end: b.end, customerName: b.customerName },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof SlotUnavailableError || err instanceof SlotTakenError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    throw err;
  }
}
