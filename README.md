# Agenda Citas

Sistema de reservas en línea para negocios que trabajan con horas agendadas (kinesiología, peluquería, consultas). El cliente elige servicio, día y hora y recibe su confirmación al instante; el negocio ve y gestiona sus reservas en un panel protegido.

**Stack:** Next.js 15 (App Router) · TypeScript · PostgreSQL · Zod · Vitest · GitHub Actions

## Qué resuelve

- **Disponibilidad real:** las horas se calculan a partir del horario de atención por tramos, la duración de cada servicio, la antelación mínima y las reservas existentes.
- **Sin dobles reservas:** además de la validación en la API, Postgres tiene una restricción de exclusión (`EXCLUDE USING gist` sobre rangos de tiempo), así que dos solicitudes simultáneas a la misma hora nunca quedan ambas confirmadas.
- **Panel del negocio** con reservas próximas por día, métricas y cancelación (la hora queda libre de inmediato).
- **Zona horaria explícita:** todo se calcula en `America/Santiago`, sin depender de la zona del servidor.
- **Accesible:** formularios con errores asociados a cada campo, grupos de opciones con `role="radio"`, foco gestionado y respeto por `prefers-reduced-motion`.

## Arquitectura

```
src/
  lib/
    business.ts        Servicios y horario del negocio (configuración)
    slots.ts           Cálculo de horas disponibles (función pura)
    booking-service.ts Reglas de negocio al crear una reserva
    validation.ts      Esquemas Zod de entrada
    auth.ts            Sesión de administrador con HMAC (Web Crypto, funciona en Edge)
    db/
      repository.ts    Interfaz BookingRepository
      postgres.ts      Implementación con Postgres
      memory.ts        Implementación en memoria (tests y modo demo)
  app/
    page.tsx           Reserva pública
    admin/page.tsx     Panel (protegido por middleware)
    api/               availability, bookings, admin/bookings, login, logout
  middleware.ts        Protege /admin y /api/admin
db/schema.sql          Esquema con la restricción anti-cruce
tests/                 Unitarios, de API y de integración con Postgres
```

### API

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/availability?date=YYYY-MM-DD&service=id` | Horas disponibles |
| POST | `/api/bookings` | Crea una reserva (`201`, `409` si la hora se tomó, `422` con errores por campo) |
| GET | `/api/admin/bookings?from=YYYY-MM-DD` | Reservas desde una fecha (requiere sesión) |
| PATCH | `/api/admin/bookings/:id` | `{ "status": "cancelled" }` (requiere sesión) |
| POST | `/api/login` · `/api/logout` | Sesión del panel |

## Correr en local

```bash
npm install
npm run dev
```

Sin variables de entorno funciona en **modo demo**: las reservas viven en memoria y el panel `/admin` usa la contraseña `demo1234`.

Para usar Postgres, copia `.env.example` a `.env.local`, define `DATABASE_URL` y `ADMIN_PASSWORD` y aplica el esquema:

```bash
npm run db:migrate
```

## Tests

```bash
npm test
```

Cubren el cálculo de horarios (tramos, antelación, cruces, días cerrados), la validación, las reglas de reserva (incluida la concurrencia), las rutas de la API y la autenticación. Si `DATABASE_URL` está definida, también corren las pruebas de integración contra Postgres; en CI se levanta un servicio Postgres 16 para ejecutarlas.

## Despliegue en Vercel

1. Importa el repositorio en Vercel.
2. En la pestaña **Storage** del proyecto crea una base Neon (Postgres) y conéctala: Vercel agrega `DATABASE_URL` solo.
3. Define `ADMIN_PASSWORD` en **Settings → Environment Variables** y vuelve a desplegar.

El esquema se aplica automáticamente en cada build (`scripts/migrate.mjs --if-configured`).

Sin `DATABASE_URL` el despliegue funciona en modo demo.

---

Proyecto de Luis Matías Melo Guzmán.
