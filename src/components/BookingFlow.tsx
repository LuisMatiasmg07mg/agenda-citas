"use client";

import { useEffect, useRef, useState } from "react";
import { formatCLP, formatDateLong, formatDateParts } from "@/lib/format";
import type { Service } from "@/lib/types";

type Confirmed = { id: string; serviceId: string; date: string; start: string; end: string; customerName: string };
type FieldErrors = Partial<Record<"customerName" | "email" | "phone" | "notes", string[]>>;

export function BookingFlow({ services, dates }: { services: Service[]; dates: string[] }) {
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState(dates[0] ?? "");
  const [slots, setSlots] = useState<string[] | null>(null);
  const [slotsError, setSlotsError] = useState("");
  const [start, setStart] = useState("");
  const [form, setForm] = useState({ customerName: "", email: "", phone: "", notes: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmed, setConfirmed] = useState<Confirmed | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  const service = services.find((s) => s.id === serviceId);

  useEffect(() => {
    if (!serviceId || !date) return;
    const ctrl = new AbortController();
    setSlots(null);
    setSlotsError("");
    fetch(`/api/availability?date=${date}&service=${serviceId}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { slots: string[] }) => setSlots(d.slots))
      .catch((e) => { if (e?.name !== "AbortError") setSlotsError("No pudimos cargar los horarios. Intenta de nuevo."); });
    return () => ctrl.abort();
  }, [serviceId, date, reloadKey]);

  useEffect(() => { if (confirmed) doneRef.current?.focus(); }, [confirmed]);

  const pickStart = (s: string) => {
    setStart(s);
    setSubmitError("");
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId, date, start, ...form }),
      });
      const data = await res.json();
      if (res.status === 201) { setConfirmed(data); return; }
      if (res.status === 422) {
        setErrors(data.fields ?? {});
        const first = Object.keys(data.fields ?? {})[0];
        if (first) document.getElementById(`f-${first}`)?.focus();
        return;
      }
      setSubmitError(data.error ?? "No pudimos guardar la reserva.");
      if (res.status === 409) { setStart(""); setReloadKey((k) => k + 1); }
    } catch {
      setSubmitError("Sin conexión. Revisa tu internet e intenta de nuevo.");
    } finally {
      setSending(false);
    }
  }

  const reset = () => {
    setConfirmed(null); setStart(""); setServiceId(""); setErrors({});
    setForm({ customerName: "", email: "", phone: "", notes: "" });
  };

  if (confirmed) {
    const s = services.find((x) => x.id === confirmed.serviceId);
    return (
      <div className="card done" ref={doneRef} tabIndex={-1} role="status">
        <div className="done-icon" aria-hidden="true">✓</div>
        <h2>¡Listo, {confirmed.customerName.split(" ")[0]}! Tu hora está reservada</h2>
        <dl className="summary">
          <div><dt>Servicio</dt><dd>{s?.name}</dd></div>
          <div><dt>Día</dt><dd className="cap">{formatDateLong(confirmed.date)}</dd></div>
          <div><dt>Hora</dt><dd>{confirmed.start} a {confirmed.end}</dd></div>
          <div><dt>Código</dt><dd className="mono">{confirmed.id.slice(0, 8).toUpperCase()}</dd></div>
        </dl>
        <button className="btn btn-secondary" onClick={reset}>Reservar otra hora</button>
      </div>
    );
  }

  const err = (k: keyof FieldErrors) => errors[k]?.[0];
  const field = (k: keyof FieldErrors) => ({
    id: `f-${k}`, value: form[k], "aria-invalid": !!err(k) || undefined, "aria-describedby": err(k) ? `e-${k}` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [k]: e.target.value }));
      if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
    },
  });

  return (
    <div className="flow">
      <section className="card" aria-labelledby="step1">
        <h2 id="step1"><span className="step">1</span> Servicio</h2>
        <div className="services" role="radiogroup" aria-labelledby="step1">
          {services.map((s) => (
            <button key={s.id} type="button" role="radio" aria-checked={s.id === serviceId}
                    className="service" onClick={() => { setServiceId(s.id); setStart(""); }}>
              <span className="service-name">{s.name}</span>
              <span className="service-desc">{s.description}</span>
              <span className="service-meta">{s.durationMin} min · {formatCLP(s.priceClp)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card" aria-labelledby="step2" data-disabled={!service}>
        <h2 id="step2"><span className="step">2</span> Día y hora</h2>
        {!service ? (
          <p className="muted">Primero elige un servicio.</p>
        ) : (
          <>
            <div className="dates" role="radiogroup" aria-label="Día">
              {dates.map((d) => {
                const p = formatDateParts(d);
                return (
                  <button key={d} type="button" role="radio" aria-checked={d === date} aria-label={formatDateLong(d)}
                          className="date" onClick={() => { setDate(d); setStart(""); }}>
                    <span className="date-wd">{p.weekday}</span>
                    <span className="date-d">{p.day}</span>
                    <span className="date-m">{p.month}</span>
                  </button>
                );
              })}
            </div>
            <p className="muted small cap" aria-live="polite">{formatDateLong(date)}{slots && ` · ${slots.length} ${slots.length === 1 ? "hora disponible" : "horas disponibles"}`}</p>
            {slotsError ? (
              <p className="error">{slotsError} <button className="link" onClick={() => setReloadKey((k) => k + 1)}>Reintentar</button></p>
            ) : slots === null ? (
              <div className="slots" aria-busy="true">{Array.from({ length: 8 }, (_, i) => <span key={i} className="slot skeleton" />)}</div>
            ) : slots.length === 0 ? (
              <p className="empty">No quedan horas este día. Prueba con otro.</p>
            ) : (
              <div className="slots" role="radiogroup" aria-label="Hora">
                {slots.map((s) => (
                  <button key={s} type="button" role="radio" aria-checked={s === start} className="slot" onClick={() => pickStart(s)}>{s}</button>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <section className="card" aria-labelledby="step3">
        <h2 id="step3"><span className="step">3</span> Tus datos</h2>
        {!start || !service ? (
          <p className="muted">Elige una hora para continuar.</p>
        ) : (
          <form ref={formRef} onSubmit={submit} noValidate className="form">
            <p className="picked">
              {service.name} · <span className="cap">{formatDateLong(date)}</span> · {start}
            </p>
            <div className="field">
              <label htmlFor="f-customerName">Nombre y apellido</label>
              <input {...field("customerName")} autoComplete="name" required />
              {err("customerName") && <p id="e-customerName" className="error">{err("customerName")}</p>}
            </div>
            <div className="row">
              <div className="field">
                <label htmlFor="f-email">Email</label>
                <input {...field("email")} type="email" autoComplete="email" required />
                {err("email") && <p id="e-email" className="error">{err("email")}</p>}
              </div>
              <div className="field">
                <label htmlFor="f-phone">Teléfono</label>
                <input {...field("phone")} type="tel" autoComplete="tel" placeholder="+56 9" required />
                {err("phone") && <p id="e-phone" className="error">{err("phone")}</p>}
              </div>
            </div>
            <div className="field">
              <label htmlFor="f-notes">Comentario <span className="muted">(opcional)</span></label>
              <textarea {...field("notes")} rows={3} placeholder="Ej.: dolor lumbar hace dos semanas" />
            </div>
            {submitError && <p className="error banner" role="alert">{submitError}</p>}
            <button className="btn btn-primary" disabled={sending}>{sending ? "Reservando…" : "Confirmar reserva"}</button>
          </form>
        )}
      </section>
    </div>
  );
}
