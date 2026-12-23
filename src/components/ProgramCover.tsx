import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { dateParts, placeLabel } from "@/lib/program";
import type { LedgerRace } from "./RaceLedger";

/**
 * Portada de RunHub: verde bosque con luz lima, H1 de carretera, buscador grande
 * y acceso rápido a las búsquedas más frecuentes. No copia assets ni textos
 * de terceros; el dorsal decorativo se alimenta de datos reales del catálogo.
 */
export default function ProgramCover({
  races,
  total,
  provinces,
  openRaces,
}: {
  races: LedgerRace[];
  total: number;
  provinces: number;
  openRaces: number;
}) {
  const main = races[0];
  const mainDate = main ? dateParts(main.date) : null;

  const quickSearches = [
    { href: "/calendario?tipo=ASFALTO", label: "Asfalto" },
    { href: "/calendario?distancia=corto", label: "Hasta 5 km" },
    { href: "/calendario?distancia=medio", label: "5–15 km" },
    { href: "/calendario?precio=gratis", label: "Gratis" },
    { href: "/calendario?tipo=TRAIL", label: "Trail" },
    { href: "/calendario?tipo=MEDIA_MARATON", label: "Media maratón" },
    { href: "/calendario?tipo=MARATON", label: "Maratón" },
  ];

  return (
    <section className="bg-hero text-chalk border-b border-carbon-line" aria-labelledby="portada-titulo">
      <div className="mx-auto max-w-[1288px] px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        <div className="grid min-w-0 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary-light">
              RunHub · Carreras populares en España
            </p>
            <h1
              id="portada-titulo"
              className="display-title mt-4 text-[46px] sm:text-[62px] lg:text-[72px] text-chalk"
            >
              Encuentra tu próxima carrera
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-chalk/70">
              {total.toLocaleString("es-ES")} carreras próximas en {provinces} provincias ·{" "}
              {openRaces.toLocaleString("es-ES")} con inscripción abierta
            </p>

            <form
              action="/calendario"
              method="GET"
              className="mt-8 grid min-w-0 grid-cols-[20px_minmax(0,1fr)] items-center gap-x-3 gap-y-3 sm:flex sm:items-stretch"
            >
              <Search size={20} className="shrink-0 self-center text-chalk/50 sm:hidden" aria-hidden="true" />
              <label htmlFor="portada-buscar" className="sr-only">
                Buscar carreras
              </label>
              <div className="relative min-w-0 sm:flex-1">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 hidden -translate-y-1/2 text-chalk/50 sm:block"
                  aria-hidden="true"
                />
                <input
                  id="portada-buscar"
                  type="text"
                  name="buscar"
                  placeholder="Carrera, pueblo o provincia"
                  className="h-14 w-full min-w-0 rounded-2xl border border-carbon-line bg-white/8 px-4 text-[15px] font-medium text-chalk placeholder:text-chalk/45 focus:border-accent focus:outline-none sm:pl-11"
                />
              </div>
              <button
                type="submit"
                className="col-span-2 inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-accent px-8 font-display text-[18px] font-extrabold uppercase tracking-[0.04em] text-carbon transition-colors hover:bg-primary-light sm:col-span-1 sm:shrink-0"
              >
                Buscar
              </button>
            </form>

            <nav aria-label="Búsquedas rápidas" className="mt-4 flex flex-wrap gap-2">
              {quickSearches.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center rounded-pill border border-carbon-line bg-white/5 px-3.5 py-1.5 text-[13px] font-semibold text-chalk/90 transition-colors hover:border-accent hover:text-chalk"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Clúster original: dorsal de la próxima carrera + medallas */}
          {main && mainDate && (
            <div className="relative hidden min-w-0 lg:block" aria-hidden="true">
              <div className="relative z-10 rotate-[3deg] rounded-[22px] border border-white/15 bg-[#20352a] p-6 shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary-light">
                    Próxima salida
                  </span>
                  <span className="inline-flex h-14 w-14 flex-col items-center justify-center rounded-xl bg-accent text-carbon">
                    <span className="font-display text-[26px] font-extrabold leading-[0.9]">{mainDate.day}</span>
                    <span className="font-display text-[11px] font-extrabold uppercase tracking-[0.08em]">
                      {mainDate.month}
                    </span>
                  </span>
                </div>
                <p className="mt-6 font-display text-[30px] font-extrabold uppercase leading-[0.95] text-chalk line-clamp-2">
                  {main.name}
                </p>
                <p className="mt-3 text-[13px] font-semibold text-chalk/75">
                  {placeLabel(main.location, main.province)}
                </p>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-[12px] font-semibold text-chalk/60">
                    {main.distance || "Distancia por confirmar"}
                  </span>
                  <Link
                    href={`/carrera/${main.slug}`}
                    tabIndex={-1}
                    className="inline-flex items-center gap-1 text-[12px] font-bold text-primary-light"
                  >
                    Ver ficha <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>

              <div className="absolute -bottom-8 -left-8 z-20 flex h-24 w-24 rotate-[-14deg] items-center justify-center rounded-full border-4 border-[#daf18a] bg-gradient-to-br from-[#f1f6dc] to-[#c9e85c] shadow-lg">
                <span className="font-display text-[22px] font-extrabold uppercase leading-none text-carbon">
                  RUN
                  <br />
                  HUB
                </span>
              </div>
              <div className="absolute -right-5 -top-6 z-0 h-32 w-32 rounded-full border-[10px] border-primary-light/30" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
