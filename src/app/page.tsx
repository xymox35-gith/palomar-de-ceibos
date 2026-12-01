import type { Metadata } from 'next';

import { HeroPromo } from '@/components/hero-promo';
import { Temporada } from '@/components/temporada';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: 'Club Social Palomar · Verano 2026-27' },
  description: site.description,
};

const foto = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export default function Home() {
  return (
    <main>
      <section className="relative overflow-hidden bg-brand text-white">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-stretch gap-10 px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:pb-24">
          <div className="min-w-0">
            <p className="inline-block border border-sea px-3 py-1 font-mono text-xs uppercase tracking-widest text-white">
              Club Social Palomar · Ceibos · Verano 2026-27
            </p>
            <h1 className="mt-5 font-display text-5xl uppercase leading-[0.95] tracking-wide sm:text-7xl lg:text-8xl">
              El verano del barrio <span className="text-accent">late</span> aquí
            </h1>
            <p className="mt-5 text-xl font-medium text-white sm:text-2xl">Otro verano en el club</p>
            <div className="mt-8">
              <HeroPromo />
            </div>
            <a
              className="mt-8 inline-flex items-center gap-3 bg-accent px-7 py-4 text-lg font-semibold text-brand transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sea/60"
              href="#reserva"
            >
              Quiero anotarme
              <svg aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="square" />
              </svg>
            </a>
          </div>
          <div className="relative min-h-72 border-4 border-accent shadow-[8px_8px_0_0_var(--color-sea)] sm:min-h-96">
            <img
              alt="Borde amarillo de una pileta con escalera y agua turquesa"
              className="absolute inset-0 size-full object-cover"
              fetchPriority="high"
              src={foto('1504309092620-4d0ec726efa4', 1600)}
            />
            <div className="absolute -left-3 -top-5 grid size-28 -rotate-12 place-items-center rounded-full bg-coral text-center font-display text-2xl uppercase leading-none text-brand sm:-left-6 sm:size-32 sm:text-3xl">
              <span>
                Verano
                <br />
                26-27
              </span>
            </div>
          </div>
        </div>
        <svg aria-hidden className="relative block h-6 w-full text-ice sm:h-10" preserveAspectRatio="none" viewBox="0 0 1440 48">
          <path
            d="M0 24Q90 0 180 24T360 24T540 24T720 24T900 24T1080 24T1260 24T1440 24V48H0Z"
            fill="currentColor"
          />
        </svg>
      </section>
      <Temporada />
    </main>
  );
}
