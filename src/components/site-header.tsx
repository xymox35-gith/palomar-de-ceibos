import Link from 'next/link';

import { hasShell, site } from '@/lib/site';

const link =
  'hidden px-3 py-2 text-sm font-medium text-white/85 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 sm:inline-block';

// One-page poster header: the club's name in Anton, the section links, one CTA. No accounts, no sign-in.
export function SiteHeader() {
  if (!hasShell()) return null;
  return (
    <header className="sticky top-0 z-20 border-b-4 border-sea bg-brand text-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          className="flex min-w-0 items-center gap-2.5 font-display text-xl uppercase tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          href="/"
        >
          {site.logo ? (
            <img alt="" className="h-8 w-auto" src={site.logo} />
          ) : (
            <span aria-hidden className="size-4 shrink-0 rounded-full bg-accent ring-4 ring-sea" />
          )}
          <span className="truncate">{site.name}</span>
        </Link>
        <nav className="flex shrink-0 items-center gap-1">
          {site.nav.map((l) => (
            <a className={link} href={l.href} key={l.href}>
              {l.label}
            </a>
          ))}
          <a
            className="bg-accent px-3.5 py-2 text-sm font-semibold text-brand transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            href="/#reserva"
          >
            Anótate
          </a>
        </nav>
      </div>
    </header>
  );
}
