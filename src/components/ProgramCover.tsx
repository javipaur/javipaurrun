import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { dateParts, placeLabel } from "@/lib/program";
import type { LedgerRace } from "./RaceLedger";

/**
 * Portada de la guía: un rail de fechas y un campo azul con la próxima carrera.
 * Es la tesis de la superficie en el primer viewport, no una cabecera de foto.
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
  const [main, ...rest] = races;

  return (
    <section className="border-y border-text-primary" aria-labelledby="programa-titulo">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 border-b border-border py-3 program-kicker">
          <span>RunHub · Guía del corredor</span>
          <span className="hidden sm:inline tabular">
            {total} próximas · {provinces} provincias · {openRaces} con inscripción
          </span>
        </div>

        {main ? (
          <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[13rem_minmax(0,1fr)]">
            {/* Rail de fechas: en móvil va detrás del campo, como tira horizontal */}
            <div className="order-2 lg:order-1 min-w-0 border-t lg:border-t-0 lg:border-r border-border py-5 lg:pr-5">
              <p className="program-kicker mb-4">En el calendario</p>
              <div className="flex lg:flex-col gap-5 lg:gap-0 overflow-x-auto scrollbar-none">
                {[main, ...rest].slice(0, 4).map((race, i) => {
                  const date = dateParts(race.date);
                  return (
                    <Link
                      key={race.id}
                      href={`/carrera/${race.slug}`}
                      className={`flex lg:items-start items-center gap-3 shrink-0 lg:py-3 lg:border-b lg:border-border lg:last:border-b-0 group ${
                        i === 0 ? "" : "opacity-80 hover:opacity-100"
                      }`}
                    >
                      <span className="text-2xl lg:text-3xl font-extrabold tabular leading-none w-9 shrink-0">
                        {date.day}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[10px] font-bold tracking-[0.18em] text-text-secondary">
                          {date.month}
                        </span>
                        <span className="block text-xs font-semibold truncate max-w-[9rem] lg:max-w-[7.5rem] group-hover:text-primary transition-colors">
                          {race.name}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Campo azul: primero en móvil, a la derecha del rail en escritorio */}
            <div className="order-1 lg:order-2 min-w-0 program-field p-6 sm:p-9 lg:p-12">
              <p className="text-white text-[11px] font-bold uppercase tracking-[0.2em]">
                La próxima en el calendario
              </p>
              <h1
                id="programa-titulo"
                className="mt-4 text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-[0.95] tracking-[-0.04em] text-balance max-w-3xl"
              >
                {main.name}
              </h1>

              <dl className="mt-8 sm:mt-10 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5 border-t border-white/30 pt-5 max-w-3xl">
                <div>
                  <dt className="text-white/90 text-[10px] font-bold uppercase tracking-[0.18em]">Fecha</dt>
                  <dd className="mt-1 text-lg sm:text-xl font-bold tabular">{dateParts(main.date).full}</dd>
                </div>
                <div>
                  <dt className="text-white/90 text-[10px] font-bold uppercase tracking-[0.18em]">Distancia</dt>
                  <dd className="mt-1 text-lg sm:text-xl font-bold tabular">
                    {main.distance || <span className="text-base font-medium text-white/90">por confirmar</span>}
                  </dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="text-white/90 text-[10px] font-bold uppercase tracking-[0.18em]">Lugar</dt>
                  <dd className="mt-1 text-lg sm:text-xl font-bold truncate">
                    {placeLabel(main.location, main.province)}
                  </dd>
                </div>
              </dl>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href={`/carrera/${main.slug}`} className="ticket-tab">
                  Abrir la ficha <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
                {main.url && (
                  <a
                    href={main.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-3 text-sm font-bold text-white border border-white/60 hover:bg-white/10 transition-colors"
                  >
                    Inscripción <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="program-field p-8 sm:p-12">
            <p className="text-white text-[11px] font-bold uppercase tracking-[0.2em]">Guía del corredor</p>
            <h1 id="programa-titulo" className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-tight">
              Encuentra tu próxima carrera
            </h1>
          </div>
        )}

        {/* Faja inferior: búsqueda y talón de acompañantes */}
        <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_19rem] gap-6 md:gap-10 py-6">
          <form action="/calendario" method="GET" className="flex min-w-0 items-end gap-3 border-b-2 border-text-primary pb-3">
            <Search size={20} className="shrink-0 text-text-secondary mb-2" aria-hidden="true" />
            <label htmlFor="portada-buscar" className="sr-only">
              Buscar carreras
            </label>
            <input
              id="portada-buscar"
              type="text"
              name="buscar"
              placeholder="Nombre, ciudad o provincia"
              className="flex-1 min-w-0 bg-transparent text-base sm:text-lg font-semibold placeholder:text-text-tertiary focus:outline-none py-1"
            />
            <button type="submit" className="btn-primary shrink-0">
              Buscar <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          </form>

          <aside className="animar-stub min-w-0">
            <p className="program-kicker !text-primary">Talón acompañantes</p>
            <p className="mt-2 text-base font-extrabold">¿Vas a animar?</p>
            <p className="mt-1.5 text-xs text-text-secondary leading-relaxed">
              Puntos para ver pasar al pelotón, horarios estimados y mapa en la ficha de cada carrera.
            </p>
            <Link
              href={main ? `/carrera/${main.slug}#animar` : "/calendario"}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              Ver guía Animar <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
