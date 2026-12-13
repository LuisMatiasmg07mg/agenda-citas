import type { Service } from "./types";

/** Datos del negocio de demostración. Se cambian aquí sin tocar la lógica. */
export const BUSINESS = {
  name: "Kinésica Ñuñoa",
  address: "Av. Irarrázaval 3150, Ñuñoa",
  timeZone: "America/Santiago",
  /** Minutos entre un inicio de cita y el siguiente */
  slotStepMin: 15,
  /** Días hacia adelante que se pueden reservar */
  bookingWindowDays: 21,
  /** Antelación mínima para reservar, en minutos */
  minNoticeMin: 60,
  /** Horario por día de la semana (0 = domingo). Cada tramo es [inicio, fin). */
  hours: {
    0: [],
    1: [["09:00", "13:00"], ["14:00", "19:00"]],
    2: [["09:00", "13:00"], ["14:00", "19:00"]],
    3: [["09:00", "13:00"], ["14:00", "19:00"]],
    4: [["09:00", "13:00"], ["14:00", "19:00"]],
    5: [["09:00", "13:00"], ["14:00", "17:00"]],
    6: [["10:00", "14:00"]],
  } as Record<number, [string, string][]>,
};

export const SERVICES: Service[] = [
  { id: "evaluacion", name: "Evaluación inicial", description: "Primera consulta: entrevista, evaluación física y plan de tratamiento.", durationMin: 45, priceClp: 25000 },
  { id: "kinesiologia", name: "Sesión de kinesiología", description: "Terapia manual y ejercicio guiado para lesiones y dolor.", durationMin: 45, priceClp: 22000 },
  { id: "masaje", name: "Masaje descontracturante", description: "Masaje de espalda, cuello y hombros para liberar tensión.", durationMin: 60, priceClp: 30000 },
  { id: "control", name: "Control", description: "Revisión de avance y ajuste de ejercicios para la casa.", durationMin: 30, priceClp: 15000 },
];

export const getService = (id: string) => SERVICES.find((s) => s.id === id);
