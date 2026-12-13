import postgres from "postgres";
import type { Booking, NewBooking } from "../types";
import { SlotTakenError, type BookingRepository } from "./repository";

type Row = {
  id: string; service_id: string; date: string; start_time: string; end_time: string;
  customer_name: string; email: string; phone: string; notes: string; status: Booking["status"]; created_at: Date;
};

const toBooking = (r: Row): Booking => ({
  id: r.id, serviceId: r.service_id, date: r.date, start: r.start_time.slice(0, 5), end: r.end_time.slice(0, 5),
  customerName: r.customer_name, email: r.email, phone: r.phone, notes: r.notes, status: r.status,
  createdAt: r.created_at.toISOString(),
});

const COLUMNS = "id, service_id, to_char(date, 'YYYY-MM-DD') as date, start_time::text, end_time::text, customer_name, email, phone, notes, status, created_at";

export class PostgresRepository implements BookingRepository {
  constructor(private sql: postgres.Sql) {}

  async listByDate(date: string) {
    const rows = await this.sql.unsafe<Row[]>(`select ${COLUMNS} from bookings where date = $1 order by start_time`, [date]);
    return rows.map(toBooking);
  }

  async listFrom(date: string) {
    const rows = await this.sql.unsafe<Row[]>(`select ${COLUMNS} from bookings where date >= $1 order by date, start_time`, [date]);
    return rows.map(toBooking);
  }

  async create(input: NewBooking & { end: string }) {
    try {
      const [row] = await this.sql.unsafe<Row[]>(
        `insert into bookings (service_id, date, start_time, end_time, customer_name, email, phone, notes)
         values ($1, $2, $3, $4, $5, $6, $7, $8) returning ${COLUMNS}`,
        [input.serviceId, input.date, input.start, input.end, input.customerName, input.email, input.phone, input.notes],
      );
      return toBooking(row);
    } catch (err) {
      // 23P01 = exclusion_violation: la restricción no_overlap de db/schema.sql detectó un cruce.
      if ((err as { code?: string }).code === "23P01") throw new SlotTakenError();
      throw err;
    }
  }

  async cancel(id: string) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    const [row] = await this.sql.unsafe<Row[]>(
      `update bookings set status = 'cancelled' where id = $1 returning ${COLUMNS}`, [id]);
    return row ? toBooking(row) : null;
  }
}
