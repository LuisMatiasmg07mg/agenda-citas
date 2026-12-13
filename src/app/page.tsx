import Link from "next/link";
import { BookingFlow } from "@/components/BookingFlow";
import { BUSINESS, SERVICES } from "@/lib/business";
import { isDemoMode } from "@/lib/db";
import { addDays, nowIn, weekday } from "@/lib/time";

export const dynamic = "force-dynamic";

export default function Home() {
  const today = nowIn(BUSINESS.timeZone).date;
  const dates = Array.from({ length: BUSINESS.bookingWindowDays + 1 }, (_, i) => addDays(today, i))
    .filter((d) => (BUSINESS.hours[weekday(d)] ?? []).length > 0);

  return (
    <main className="page">
      <header className="topbar">
        <div className="wrap topbar-inner">
          <p className="brand">{BUSINESS.name}</p>
          <p className="muted small">{BUSINESS.address}</p>
        </div>
      </header>
      <div className="wrap">
        <div className="intro">
          <h1>Reserva tu hora</h1>
          <p className="muted">Elige el servicio, el día y la hora. Te confirmamos al instante.</p>
        </div>
        <BookingFlow services={SERVICES} dates={dates} />
        <footer className="foot muted small">
          {isDemoMode() && <p>Modo demo: las reservas se guardan en memoria y se reinician con el servidor.</p>}
          <p><Link href="/admin">Panel del negocio</Link> · Proyecto de Luis Matías Melo Guzmán</p>
        </footer>
      </div>
    </main>
  );
}
