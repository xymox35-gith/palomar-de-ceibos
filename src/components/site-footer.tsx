import { hasShell, site } from '@/lib/site';

const label = 'font-mono text-xs uppercase tracking-widest text-accent';

// Club details are examples (the task gives none): the owner replaces them with the real ones.
export function SiteFooter() {
  if (!hasShell()) return null;
  return (
    <footer className="border-t-4 border-sea bg-brand text-slate-200">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-px border border-white/20 bg-white/20 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-brand p-5 sm:col-span-2 lg:col-span-1">
            <p className="flex items-center gap-2.5 font-display text-2xl uppercase tracking-wide text-white">
              {site.logo ? <img alt="" className="h-8 w-auto" src={site.logo} /> : null}
              {site.name}
            </p>
            <p className="mt-2 text-sm leading-6">El club del barrio, en Ceibos, Uruguay. Temporada de verano 2026-27.</p>
          </div>
          <div className="bg-brand p-5">
            <p className={label}>Dónde</p>
            <p className="mt-2 text-sm leading-6 text-white">Calle de los Ceibos 1250, barrio Ceibos, Uruguay</p>
            <a
              className="mt-2 inline-block text-sm text-accent underline underline-offset-4 hover:text-white"
              href="https://maps.google.com/?q=Club+Social+Palomar+Ceibos+Uruguay"
              rel="noopener"
              target="_blank"
            >
              Cómo llegar
            </a>
          </div>
          <div className="bg-brand p-5">
            <p className={label}>Contacto</p>
            <p className="mt-2 font-mono text-sm leading-6 text-white">+598 0000 0000</p>
            <p className="break-all font-mono text-sm leading-6 text-white">hola@clubpalomar.example</p>
          </div>
          <div className="bg-brand p-5">
            <p className={label}>Pileta</p>
            <p className="mt-2 text-sm leading-6 text-white">Martes a domingo</p>
            <p className="font-mono text-sm leading-6 text-white">10:00 – 20:00</p>
            <p className="mt-1 text-sm">Temporada 15 dic 2026 – 15 mar 2027</p>
          </div>
        </div>
        <p className="mt-6 text-xs leading-5 text-slate-300">
          © {new Date().getFullYear()} {site.name}. Dirección, teléfono y correo son datos de ejemplo: reemplázalos por
          los reales del club.
        </p>
      </div>
    </footer>
  );
}
