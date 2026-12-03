'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';

import {
  cargarPlanes,
  cargarReservas,
  FECHA_LIMITE_PROMO,
  formatoPrecio,
  guardarReserva,
  precioPara,
  promoVigente,
  type Plan,
  type Reserva,
} from '@/lib/club';
import { fechaCorta } from '@/components/hero-promo';

const foto = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

const FOTOS: Record<string, { id: string; alt: string }> = {
  individual: { id: '1557459325-b6733cbeae9c', alt: 'Agua turquesa de una pileta con escalera' },
  familiar: { id: '1761519092908-82b7946946c5', alt: 'Niña flotando de espaldas en una pileta' },
  colonia: { id: '1770425033857-52937bcdff34', alt: 'Niño con flotadores en los brazos en el agua' },
  aquagym: { id: '1536331568701-0b15cbb1a918', alt: 'Persona nadando junto a un flotador a rayas' },
};
const FOTO_DEFECTO = FOTOS.individual;

type Errores = { plan?: string; integrantes?: string; nombre?: string; email?: string; general?: string };

const input =
  'mt-1.5 block w-full rounded-sm border-2 border-brand bg-white px-3 py-2.5 text-base text-slate-900 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sea/40 disabled:bg-slate-100';
const errorTxt = 'mt-1.5 text-sm font-medium text-red-700';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Temporada() {
  const [planes, setPlanes] = useState<Plan[] | null>(null);
  const [vigente, setVigente] = useState(false);
  const [planId, setPlanId] = useState('');
  const [integrantes, setIntegrantes] = useState('');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [esSocio, setEsSocio] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [exito, setExito] = useState<Reserva | null>(null);
  const selectRef = useRef<HTMLSelectElement>(null);
  const exitoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPlanes(cargarPlanes());
    cargarReservas();
    setVigente(promoVigente());
  }, []);

  useEffect(() => {
    if (exito) exitoRef.current?.focus();
  }, [exito]);

  const plan = planes?.find((p) => p.id === planId) ?? null;
  const limite = fechaCorta(FECHA_LIMITE_PROMO);

  function cambiarPlan(id: string) {
    setPlanId(id);
    // integrantes only exists for the family pass: switching away drops its value
    if (!planes?.find((p) => p.id === id)?.familiar) setIntegrantes('');
    setErrores((e) => ({ ...e, plan: undefined, integrantes: undefined, general: undefined }));
  }

  function elegir(id: string) {
    if (exito) {
      setExito(null);
      setNombre('');
      setEmail('');
      setEsSocio(false);
    }
    cambiarPlan(id);
    window.setTimeout(() => {
      document.getElementById('reserva')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      selectRef.current?.focus({ preventScroll: true });
    }, 0);
  }

  function enviar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const e: Errores = {};
    if (!plan) e.plan = 'Elige un plan.';
    let cant: number | undefined;
    if (plan?.familiar) {
      const t = integrantes.trim();
      cant = Number(t);
      if (!/^\d+$/.test(t) || cant < 2 || cant > 6) e.integrantes = 'Indica un número entero de integrantes entre 2 y 6.';
    }
    if (nombre.trim().length < 2) e.nombre = 'Escribe tu nombre.';
    if (!EMAIL.test(email.trim()) || email.trim().length > 254) e.email = 'Escribe un email válido, por ejemplo nombre@correo.com.';
    if (e.plan || e.integrantes || e.nombre || e.email || !plan) {
      setErrores(e);
      return;
    }
    let res;
    try {
      res = guardarReserva({
        plan,
        ...(plan.familiar ? { integrantes: cant } : {}),
        nombre,
        email,
        esSocio,
      });
    } catch {
      res = { ok: false as const, motivo: 'almacenamiento' as const };
    }
    if (res.ok) {
      setErrores({});
      setExito(res.reserva);
    } else if (res.motivo === 'duplicado') {
      setErrores({ email: 'Ya tenemos una reserva con ese email para este plan.' });
    } else {
      setErrores({
        general:
          'No pudimos guardar tus datos en este navegador (puede estar sin espacio o en modo privado). Lo que escribiste sigue aquí: inténtalo de nuevo.',
      });
    }
  }

  function otra() {
    setExito(null);
    setPlanId('');
    setIntegrantes('');
    setNombre('');
    setEmail('');
    setEsSocio(false);
    setErrores({});
  }

  return (
    <>
      <section className="scroll-mt-14 bg-ice pb-16 pt-6 sm:pb-24" id="planes">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="max-w-xl font-display text-4xl uppercase leading-none tracking-wide text-brand sm:text-5xl">
              Cuatro formas de vivir el verano
            </h2>
            <p className="max-w-sm font-mono text-sm leading-6 text-slate-700">
              {planes === null
                ? ' '
                : vigente
                  ? `Precio anticipado hasta el ${limite}. Después, precio de lista.`
                  : `La promo anticipada terminó el ${limite}: rigen los precios de lista.`}
            </p>
          </div>
          <ul className="mt-8 grid gap-px border border-brand/30 bg-brand/30 sm:grid-cols-2 lg:grid-cols-4">
            {planes === null
              ? [0, 1, 2, 3].map((i) => (
                  <li aria-hidden className="h-96 animate-pulse bg-white" key={i} />
                ))
              : planes.map((p, i) => {
                  const f = FOTOS[p.id] ?? FOTO_DEFECTO;
                  const ahorro = Math.round((1 - p.precioAnticipado / p.precioLista) * 100);
                  return (
                    <li className="flex min-w-0 flex-col bg-white" key={p.id}>
                      <div className="relative aspect-[4/3] overflow-hidden bg-sea/20">
                        <img alt={f.alt} className="size-full object-cover" loading="lazy" src={foto(f.id, 800)} />
                        {vigente && ahorro > 0 ? (
                          <span className="absolute left-0 top-3 bg-coral px-3 py-1 font-display text-2xl leading-none text-brand">
                            -{ahorro}%
                          </span>
                        ) : null}
                      </div>
                      <div className="flex flex-1 flex-col gap-4 p-4">
                        <div>
                          <p className="font-mono text-xs uppercase tracking-widest text-slate-600">
                            Plan {String(i + 1).padStart(2, '0')}
                          </p>
                          <h3 className="mt-1 font-display text-2xl uppercase leading-tight tracking-wide text-brand">
                            {p.nombre}
                          </h3>
                        </div>
                        <dl className="divide-y divide-brand/20 border-y border-brand/20 text-sm">
                          <div className="py-2">
                            <dt className="font-mono text-xs uppercase tracking-widest text-slate-600">Horario</dt>
                            <dd className="mt-0.5 leading-6 text-slate-900">{p.horario}</dd>
                          </div>
                          {p.cupo ? (
                            <div className="py-2">
                              <dt className="font-mono text-xs uppercase tracking-widest text-slate-600">Cupo</dt>
                              <dd className="mt-0.5 font-mono leading-6 text-slate-900">{p.cupo} lugares</dd>
                            </div>
                          ) : null}
                        </dl>
                        <div className="mt-auto">
                          {vigente ? (
                            <>
                              <p className="font-mono text-sm text-slate-600 line-through decoration-coral decoration-2">
                                <span className="sr-only">Precio de lista </span>
                                {formatoPrecio(p.precioLista)}
                              </p>
                              <p className="mt-1 inline-block bg-accent px-2 py-1 font-mono text-2xl font-bold tabular-nums text-brand">
                                <span className="sr-only">Precio anticipado </span>
                                {formatoPrecio(p.precioAnticipado)}
                              </p>
                              <p className="mt-1 text-xs text-slate-700">
                                Precio anticipado{p.familiar ? ', por grupo' : ''}
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="font-mono text-2xl font-bold tabular-nums text-brand">
                                <span className="sr-only">Precio de lista </span>
                                {formatoPrecio(p.precioLista)}
                              </p>
                              <p className="mt-1 text-xs text-slate-700">Precio de lista{p.familiar ? ', por grupo' : ''}</p>
                            </>
                          )}
                        </div>
                        <button
                          className="w-full bg-brand px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-sea hover:text-brand focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sea/50"
                          onClick={() => elegir(p.id)}
                          type="button"
                        >
                          Elegir plan
                          <span className="sr-only">: {p.nombre}</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
          </ul>
        </div>
      </section>

      <section className="scroll-mt-14 bg-accent text-brand" id="reserva">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <h2 className="font-display text-4xl uppercase leading-none tracking-wide sm:text-5xl">
              Anótate y asegura tu lugar
            </h2>
            <ol className="mt-8 grid gap-px border-2 border-brand bg-brand">
              {[
                ['01', 'Elige tu plan', 'Pase individual, familiar, colonia o aquagym.'],
                ['02', 'Déjanos tus datos', 'Nombre y email: son todo lo que pedimos.'],
                ['03', 'Sin pagos aquí', 'Esta página no cobra nada: tu reserva queda pendiente de contacto.'],
              ].map(([n, t, d]) => (
                <li className="flex gap-4 bg-accent p-4" key={n}>
                  <span className="font-mono text-2xl font-bold">{n}</span>
                  <span className="min-w-0">
                    <span className="block text-lg font-semibold">{t}</span>
                    <span className="block text-sm leading-6">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-8 hidden aspect-[4/3] overflow-hidden border-2 border-brand sm:block">
              <img
                alt="Pato inflable amarillo con lentes de sol flotando en la pileta"
                className="size-full object-cover"
                loading="lazy"
                src={foto('1603538966022-afcc0803652e', 800)}
              />
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <div className="border-2 border-brand bg-white p-5 text-slate-900 shadow-[8px_8px_0_0_var(--color-brand)] sm:p-8">
              {exito ? (
                <div aria-live="polite" className="outline-none" ref={exitoRef} role="status" tabIndex={-1}>
                  <span className="grid size-12 place-items-center bg-accent text-brand">
                    <svg aria-hidden className="size-7" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                      <path d="m5 12 5 5 9-10" strokeLinecap="square" />
                    </svg>
                  </span>
                  <h3 className="mt-4 font-display text-3xl uppercase tracking-wide text-brand">
                    ¡Listo, {exito.nombre.split(' ')[0]}! Tus datos están guardados
                  </h3>
                  <dl className="mt-5 grid gap-px border border-brand/30 bg-brand/30 text-sm sm:grid-cols-2">
                    {[
                      ['Plan', exito.planNombre],
                      ...(exito.integrantes ? [['Integrantes', String(exito.integrantes)]] : []),
                      ['Precio informado', formatoPrecio(exito.precioInformado)],
                      ['Email', exito.email],
                      ['Estado', exito.estado],
                    ].map(([k, v]) => (
                      <div className="min-w-0 bg-white p-3" key={k}>
                        <dt className="font-mono text-xs uppercase tracking-widest text-slate-600">{k}</dt>
                        <dd className="mt-0.5 break-words font-mono font-medium text-brand">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-4 text-sm leading-6 text-slate-700">
                    Guardamos tu reserva en este dispositivo. No se cobró nada: el club se pondrá en contacto contigo.
                  </p>
                  <button
                    className="mt-6 border-2 border-brand px-5 py-3 font-semibold text-brand transition-colors hover:bg-brand hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sea/40"
                    onClick={otra}
                    type="button"
                  >
                    Anotar otra reserva
                  </button>
                </div>
              ) : (
                <form noValidate onSubmit={enviar}>
                  <h3 className="font-display text-3xl uppercase tracking-wide text-brand">Tu reserva</h3>
                  <div className="mt-5 grid gap-5">
                    <div>
                      <label className="text-sm font-semibold" htmlFor="plan">
                        Plan
                      </label>
                      <select
                        aria-describedby={errores.plan ? 'err-plan' : undefined}
                        aria-invalid={errores.plan ? true : undefined}
                        className={input}
                        disabled={planes === null}
                        id="plan"
                        name="plan"
                        onChange={(ev) => cambiarPlan(ev.target.value)}
                        ref={selectRef}
                        required
                        value={planId}
                      >
                        <option value="">{planes === null ? 'Cargando planes…' : 'Elige un plan'}</option>
                        {planes?.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nombre}
                          </option>
                        ))}
                      </select>
                      {errores.plan ? (
                        <p className={errorTxt} id="err-plan">
                          {errores.plan}
                        </p>
                      ) : null}
                    </div>

                    {plan?.familiar ? (
                      <div>
                        <label className="text-sm font-semibold" htmlFor="integrantes">
                          Integrantes (de 2 a 6)
                        </label>
                        <input
                          aria-describedby={errores.integrantes ? 'err-integrantes' : undefined}
                          aria-invalid={errores.integrantes ? true : undefined}
                          className={`${input} sm:max-w-40`}
                          id="integrantes"
                          inputMode="numeric"
                          max={6}
                          min={2}
                          name="integrantes"
                          onChange={(ev) => setIntegrantes(ev.target.value)}
                          required
                          step={1}
                          type="number"
                          value={integrantes}
                        />
                        {errores.integrantes ? (
                          <p className={errorTxt} id="err-integrantes">
                            {errores.integrantes}
                          </p>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="text-sm font-semibold" htmlFor="nombre">
                          Nombre
                        </label>
                        <input
                          aria-describedby={errores.nombre ? 'err-nombre' : undefined}
                          aria-invalid={errores.nombre ? true : undefined}
                          autoComplete="name"
                          className={input}
                          id="nombre"
                          maxLength={80}
                          name="nombre"
                          onChange={(ev) => setNombre(ev.target.value)}
                          required
                          type="text"
                          value={nombre}
                        />
                        {errores.nombre ? (
                          <p className={errorTxt} id="err-nombre">
                            {errores.nombre}
                          </p>
                        ) : null}
                      </div>
                      <div>
                        <label className="text-sm font-semibold" htmlFor="email">
                          Email
                        </label>
                        <input
                          aria-describedby={errores.email ? 'err-email' : undefined}
                          aria-invalid={errores.email ? true : undefined}
                          autoComplete="email"
                          className={input}
                          id="email"
                          inputMode="email"
                          name="email"
                          onChange={(ev) => {
                            setEmail(ev.target.value);
                            if (errores.email) setErrores((x) => ({ ...x, email: undefined }));
                          }}
                          required
                          type="email"
                          value={email}
                        />
                        {errores.email ? (
                          <p className={errorTxt} id="err-email">
                            {errores.email}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <label className="flex cursor-pointer items-center gap-3 text-base font-medium" htmlFor="esSocio">
                      <input
                        checked={esSocio}
                        className="size-5 shrink-0 accent-brand"
                        id="esSocio"
                        name="esSocio"
                        onChange={(ev) => setEsSocio(ev.target.checked)}
                        type="checkbox"
                      />
                      Soy socio/a del club
                    </label>

                    <div aria-live="polite" className="border-2 border-dashed border-brand bg-ice p-4">
                      <p className="font-mono text-xs uppercase tracking-widest text-slate-600">Resumen</p>
                      {plan ? (
                        <div className="mt-2">
                          <p className="font-semibold text-brand">{plan.nombre}</p>
                          {plan.familiar && integrantes && /^\d+$/.test(integrantes) ? (
                            <p className="text-sm text-slate-700">Grupo de {integrantes} integrantes</p>
                          ) : null}
                          <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
                            <span className="font-mono text-3xl font-bold tabular-nums text-brand">
                              {formatoPrecio(precioPara(plan, vigente))}
                            </span>
                            {vigente ? (
                              <span className="font-mono text-sm text-slate-600 line-through decoration-coral decoration-2">
                                {formatoPrecio(plan.precioLista)}
                              </span>
                            ) : null}
                          </p>
                          <p className="mt-1 text-sm text-slate-700">
                            {vigente ? `Precio anticipado, válido hasta el ${limite}.` : 'Precio de lista.'}
                            {plan.familiar ? ' Es el precio del grupo, no por persona.' : ''}
                          </p>
                        </div>
                      ) : (
                        <p className="mt-2 text-sm text-slate-700">Elige un plan para ver el precio que te informamos.</p>
                      )}
                    </div>

                    {errores.general ? (
                      <p className="border-l-4 border-red-700 bg-red-50 p-3 text-sm font-medium text-red-800" role="alert">
                        {errores.general}
                      </p>
                    ) : null}

                    <button
                      className="w-full bg-brand px-6 py-4 text-lg font-semibold text-white transition-colors hover:bg-sea hover:text-brand focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sea/50 disabled:opacity-60 sm:w-auto"
                      disabled={planes === null}
                      type="submit"
                    >
                      Enviar mis datos
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
