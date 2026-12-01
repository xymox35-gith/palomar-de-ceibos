'use client';

import { useEffect, useState } from 'react';

import { FECHA_LIMITE_PROMO } from '@/lib/club';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function fechaCorta(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MESES[m - 1]} ${y}`;
}

const cell = 'bg-brand p-4';
const label = 'font-mono text-xs uppercase tracking-widest text-accent';

function msRestantes(): number {
  const [y, m, d] = FECHA_LIMITE_PROMO.split('-').map(Number);
  return new Date(y, m - 1, d, 23, 59, 59, 999).getTime() - Date.now();
}

function Unidad({ valor, texto }: { valor: number; texto: string }) {
  return (
    <div className="flex flex-col items-center bg-white px-1 py-3 sm:py-4">
      <span className="font-display text-4xl leading-none tabular-nums text-brand sm:text-6xl">
        {String(valor).padStart(2, '0')}
      </span>
      <span className="mt-1 font-mono text-[10px] font-medium uppercase tracking-widest text-coral sm:text-xs">{texto}</span>
    </div>
  );
}

// The countdown depends on the current time: computed after mount, never during server render.
export function HeroPromo() {
  const [ms, setMs] = useState<number | null>(null);

  useEffect(() => {
    setMs(msRestantes());
    const t = window.setInterval(() => setMs(msRestantes()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const listo = ms !== null;
  const vigente = listo && ms >= 0;
  const limite = fechaCorta(FECHA_LIMITE_PROMO);
  const seg = vigente ? Math.floor(ms / 1000) : 0;

  return (
    <div>
      <div className="min-h-14">
        {vigente ? (
          <p className="inline-block -rotate-1 bg-coral px-4 py-2 font-display text-xl uppercase tracking-wide text-brand sm:text-2xl">
            Anótate antes de fin de año
          </p>
        ) : null}
      </div>
      <div className="mt-4 min-h-[104px] border-4 border-accent bg-accent p-2 sm:min-h-[140px] sm:p-3">
        {!listo ? (
          <span aria-hidden className="block h-20 w-full animate-pulse bg-white/30" />
        ) : vigente ? (
          <>
            <p className="mb-2 font-display text-sm uppercase tracking-widest text-brand sm:text-base">
              El precio anticipado termina en
            </p>
            <div role="timer" className="grid grid-cols-4 gap-1 sm:gap-2">
              <Unidad valor={Math.floor(seg / 86400)} texto="días" />
              <Unidad valor={Math.floor((seg % 86400) / 3600)} texto="horas" />
              <Unidad valor={Math.floor((seg % 3600) / 60)} texto="min" />
              <Unidad valor={seg % 60} texto="seg" />
            </div>
          </>
        ) : (
          <p className="py-6 text-center font-display text-xl uppercase text-brand">Precio anticipado terminado: precios de lista</p>
        )}
      </div>
      <dl className="mt-4 grid gap-px border border-white/25 bg-white/25 sm:grid-cols-2">
        <div className={cell}>
          <dt className={label}>Temporada</dt>
          <dd className="mt-2 font-mono text-base font-medium leading-6 text-white">15 dic 2026 – 15 mar 2027</dd>
        </div>
        <div className={cell}>
          <dt className={label}>Precio anticipado</dt>
          <dd className="mt-2 min-h-6 font-mono text-base font-medium leading-6 text-white">
            {!listo ? (
              <span aria-hidden className="block h-5 w-32 animate-pulse bg-white/20" />
            ) : vigente ? (
              `hasta el ${limite}`
            ) : (
              `terminó el ${limite}`
            )}
          </dd>
        </div>
      </dl>
    </div>
  );
}
