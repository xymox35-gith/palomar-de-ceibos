// Lógica de la landing del club: planes, promo y reservas guardadas en localStorage (sin servicios externos).

/** Último día con precio anticipado (inclusive). Editable aquí. */
export const FECHA_LIMITE_PROMO = '2026-12-31';

export type Plan = {
  id: string;
  nombre: string;
  horario: string;
  cupo?: number;
  precioLista: number;
  precioAnticipado: number;
  familiar: boolean;
};

export type Reserva = {
  id: string;
  plan: string; // id del plan
  planNombre: string;
  integrantes?: number;
  nombre: string;
  email: string;
  esSocio: boolean;
  precioInformado: number;
  estado: 'Pendiente de contacto';
  fecha: string; // ISO
};

export const PLANES_SEMILLA: Plan[] = [
  { id: 'individual', nombre: 'Pase individual pileta', horario: 'Mar–Dom 10:00–20:00', precioLista: 2200, precioAnticipado: 1870, familiar: false },
  { id: 'familiar', nombre: 'Pase familiar (2–6 pers.)', horario: 'Precio por grupo · Mar–Dom 10:00–20:00', precioLista: 4800, precioAnticipado: 4080, familiar: true },
  { id: 'colonia', nombre: 'Colonia 6–12 años', horario: 'Mensual · Lun–Vie 9:00–13:00', cupo: 40, precioLista: 3600, precioAnticipado: 3060, familiar: false },
  { id: 'aquagym', nombre: 'Aquagym', horario: 'Mensual · Mar y Jue 19:00 · 45 min', cupo: 15, precioLista: 1500, precioAnticipado: 1275, familiar: false },
];

const KEY_PLANES = 'palomar-verano:planes';
const KEY_RESERVAS = 'palomar-verano:reservas';

/** Promo vigente si hoy (hora local) es igual o anterior al último día. */
export function promoVigente(ahora: Date = new Date()): boolean {
  return diasRestantes(ahora) >= 0;
}

/** Días hasta el fin de la promo (0 = último día). Negativo si ya venció. */
export function diasRestantes(ahora: Date = new Date()): number {
  const [y, m, d] = FECHA_LIMITE_PROMO.split('-').map(Number);
  const fin = Date.UTC(y, m - 1, d);
  const hoy = Date.UTC(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  return Math.round((fin - hoy) / 86400000);
}

export function precioPara(plan: Plan, vigente: boolean): number {
  return vigente ? plan.precioAnticipado : plan.precioLista; // el familiar es por grupo: nunca se multiplica
}

export function formatoPrecio(n: number): string {
  return `$${n.toLocaleString('es-UY')} UYU`;
}

export const normalizarEmail = (e: string) => e.trim().toLowerCase();

function leer<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? null : (JSON.parse(raw) as T);
  } catch {
    return null;
  }
}

/** Carga los planes; la semilla se guarda solo si la clave no existe (una lista vacía no es primera visita). */
export function cargarPlanes(): Plan[] {
  try {
    if (window.localStorage.getItem(KEY_PLANES) === null) {
      window.localStorage.setItem(KEY_PLANES, JSON.stringify(PLANES_SEMILLA));
      return PLANES_SEMILLA;
    }
  } catch {
    return PLANES_SEMILLA;
  }
  const guardados = leer<Plan[]>(KEY_PLANES);
  return Array.isArray(guardados) ? guardados : PLANES_SEMILLA;
}

export function cargarReservas(): Reserva[] {
  const r = leer<Reserva[]>(KEY_RESERVAS);
  return Array.isArray(r) ? r : [];
}

export type ResultadoGuardado = { ok: true; reserva: Reserva } | { ok: false; motivo: 'duplicado' | 'almacenamiento' };

export type DatosReserva = {
  plan: Plan;
  integrantes?: number;
  nombre: string;
  email: string;
  esSocio: boolean;
};

/** Guarda y verifica la escritura antes de devolver ok; ante cualquier fallo no altera los datos previos. */
export function guardarReserva(d: DatosReserva, ahora: Date = new Date()): ResultadoGuardado {
  const email = normalizarEmail(d.email);
  let previas: Reserva[];
  try {
    const raw = window.localStorage.getItem(KEY_RESERVAS);
    previas = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(previas)) return { ok: false, motivo: 'almacenamiento' };
  } catch {
    return { ok: false, motivo: 'almacenamiento' };
  }
  if (previas.some((r) => normalizarEmail(r.email) === email && r.plan === d.plan.id)) {
    return { ok: false, motivo: 'duplicado' };
  }
  const reserva: Reserva = {
    id: `res-${ahora.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    plan: d.plan.id,
    planNombre: d.plan.nombre,
    ...(d.plan.familiar ? { integrantes: d.integrantes } : {}),
    nombre: d.nombre.trim(),
    email,
    esSocio: d.esSocio,
    precioInformado: precioPara(d.plan, promoVigente(ahora)),
    estado: 'Pendiente de contacto',
    fecha: ahora.toISOString(),
  };
  try {
    const nuevas = [...previas, reserva];
    const texto = JSON.stringify(nuevas);
    window.localStorage.setItem(KEY_RESERVAS, texto);
    if (window.localStorage.getItem(KEY_RESERVAS) !== texto) throw new Error('verificación');
    return { ok: true, reserva };
  } catch {
    return { ok: false, motivo: 'almacenamiento' };
  }
}
