export type Service = {
  id: string;
  name: string;
  description: string;
  durationMin: number;
  priceClp: number;
};

export type BookingStatus = "confirmed" | "cancelled";

export type Booking = {
  id: string;
  serviceId: string;
  /** Fecha local del negocio, formato YYYY-MM-DD */
  date: string;
  /** Hora local de inicio, formato HH:MM */
  start: string;
  /** Hora local de término, formato HH:MM */
  end: string;
  customerName: string;
  email: string;
  phone: string;
  notes: string;
  status: BookingStatus;
  createdAt: string;
};

export type NewBooking = Omit<Booking, "id" | "end" | "status" | "createdAt">;
