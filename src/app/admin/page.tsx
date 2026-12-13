import type { Metadata } from "next";
import Link from "next/link";
import { CancelButton, LogoutButton } from "@/components/AdminActions";
import { BUSINESS, getService } from "@/lib/business";
import { getRepository } from "@/lib/db";
import { formatCLP, formatDateLong } from "@/lib/format";
import { nowIn } from "@/lib/time";
import type { Booking } from "@/lib/types";

export const metadata: Metadata = { title: "Reservas" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const today = nowIn(BUSINESS.timeZone).date;
  const bookings = await getRepository().listFrom(today);
  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const revenue = confirmed.reduce((sum, b) => sum + (getService(b.serviceId)?.priceClp ?? 0), 0);
  const byDate = group(bookings);

  return (
    <main className="page">
      <header className="topbar">
        <div className="wrap topbar-inner">
          <p className="brand">{BUSINESS.name} · Reservas</p>
          <div className="topbar-actions"><Link href="/" className="link">Ver página pública</Link><LogoutButton /></div>
        </div>
      </header>
      <div className="wrap">
        <h1 className="admin-title">Próximas reservas</h1>
        <dl className="stats">
          <div><dt>Reservas confirmadas</dt><dd>{confirmed.length}</dd></div>
          <div><dt>Hoy</dt><dd>{confirmed.filter((b) => b.date === today).length}</dd></div>
          <div><dt>Ingresos estimados</dt><dd>{formatCLP(revenue)}</dd></div>
        </dl>

        {bookings.length === 0 ? (
          <p className="card empty">Aún no hay reservas desde hoy. Cuando alguien reserve aparecerá aquí.</p>
        ) : (
          [...byDate].map(([date, list]) => (
            <section key={date} className="day">
              <h2 className="cap">{date === today ? "Hoy, " : ""}{formatDateLong(date)}</h2>
              <ul className="table">
                {list.map((b) => (
                  <li key={b.id} className={b.status === "cancelled" ? "is-cancelled" : undefined}>
                    <span className="t-time">{b.start}–{b.end}</span>
                    <span className="t-main">
                      <strong>{b.customerName}</strong>
                      <span className="muted small">{getService(b.serviceId)?.name}</span>
                    </span>
                    <span className="t-contact small">
                      <a href={`mailto:${b.email}`}>{b.email}</a>
                      <a href={`tel:${b.phone.replace(/\s/g, "")}`}>{b.phone}</a>
                    </span>
                    <span className="t-notes small muted">{b.notes}</span>
                    <span className="t-action">
                      {b.status === "cancelled" ? <span className="badge">Cancelada</span> : <CancelButton id={b.id} name={b.customerName} />}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </main>
  );
}

function group(list: Booking[]) {
  const m = new Map<string, Booking[]>();
  for (const b of list) m.set(b.date, [...(m.get(b.date) ?? []), b]);
  return m;
}
