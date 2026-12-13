import { NextResponse } from "next/server";
import { BUSINESS } from "@/lib/business";
import { getRepository } from "@/lib/db";
import { isValidDate, nowIn } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const from = new URL(req.url).searchParams.get("from") ?? nowIn(BUSINESS.timeZone).date;
  if (!isValidDate(from)) return NextResponse.json({ error: "Fecha no válida" }, { status: 400 });
  return NextResponse.json({ bookings: await getRepository().listFrom(from) });
}
