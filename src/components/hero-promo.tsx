'use client';

import { useEffect, useState } from 'react';

import { diasRestantes, FECHA_LIMITE_PROMO } from '@/lib/club';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function fechaCorta(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MESES[m - 1]} ${y}`;
}

const cell = 'bg-brand p-4';
const label = 'font-mono text-xs uppercase tracking-widest text-accent';

// Days left and the promo notice depend on today's date: computed after mount, never during server render.
export function HeroPromo() {
  const [dias, setDias] = useState<number | null>(null);

  useEffect(() => {
    setDias(diasRestantes());
    const t = window.setInterval(() => setDias(diasRestantes()), 60_000);
    return () => window.clearInterval(t);
  }, []);

  const listo = dias !== null;
  const vigente = listo && dias >= 0;
  const limite = fechaCorta(FECHA_LIMITE_PROMO);

  return (
    <div>
      <div className="min-h-14">
        {vigente ? (
          <p className="inline-block -rotate-1 bg-coral px-4 py-2 font-display text-xl uppercase tracking-wide text-brand sm:text-2xl">
            Anótate antes de fin de año
          </p>
        ) : null}
      </div>
      <dl className="mt-4 grid gap-px border border-white/25 bg-white/25 sm:grid-cols-3">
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
        <div className={cell}>
          <dt className={label}>{vigente ? 'Cuenta atrás' : 'Precios'}</dt>
          <dd className="mt-2 min-h-6 text-white">
            {!listo ? (
              <span aria-hidden className="block h-5 w-24 animate-pulse bg-white/20" />
            ) : vigente ? (
              <span className="font-mono text-base font-medium leading-6" aria-live="polite">
                {dias === 0 ? (
                  <span className="text-accent">Último día</span>
                ) : (
                  <>
                    quedan <span className="text-2xl font-bold tabular-nums text-accent">{dias}</span>{' '}
                    {dias === 1 ? 'día' : 'días'}
                  </>
                )}
              </span>
            ) : (
              <span className="font-mono text-base font-medium leading-6">de lista</span>
            )}
          </dd>
        </div>
      </dl>
    </div>
  );
}
