import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import { statusInput } from "@/lib/validation";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!statusInput.safeParse(await req.json().catch(() => null)).success) {
    return NextResponse.json({ error: "Solo se permite { status: 'cancelled' }" }, { status: 422 });
  }
  const booking = await getRepository().cancel(id);
  if (!booking) return NextResponse.json({ error: "Reserva no encontrada" }, { status: 404 });
  return NextResponse.json({ booking });
}
