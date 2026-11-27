import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { dateParts, placeLabel, raceTypeCode } from "@/lib/program";

export interface LedgerRace {
  id: string;
  name: string;
  slug: string;
  type: string;
  distance?: string | null;
  location: string;
  province: string;
  date: Date | string;
  time?: string | null;
  url?: string | null;
}

/**
 * Fila de programa: fecha, código de disciplina, carrera, lugar y distancia
 * alineados como un libro de carreras. Sin tarjetas gemelas ni imágenes.
 */
export default function RaceLedger({ races }: { races: LedgerRace[] }) {
  if (races.length === 0) return null;

  return (
    <div className="program-sheet overflow-hidden">
      <div className="hidden sm:grid grid-cols-[3.25rem_2.25rem_minmax(0,1fr)_8rem_7.5rem_1.5rem] gap-3 border-b border-border px-4 py-2.5 program-kicker">
        <span>Fecha</span>
        <span>Tipo</span>
        <span>Carrera</span>
        <span>Lugar</span>
        <span>Distancia</span>
        <span className="sr-only">Abrir</span>
      </div>

      {races.map((race) => {
        const date = dateParts(race.date);
        const type = raceTypeCode(race.type);

        return (
          <Link
            key={race.id}
            href={`/carrera/${race.slug}`}
            className="program-row grid grid-cols-[2.75rem_2rem_minmax(0,1fr)_1.25rem] sm:grid-cols-[3.25rem_2.25rem_minmax(0,1fr)_8rem_7.5rem_1.5rem] items-center gap-3 px-4 py-3 group"
            aria-label={`Ver ficha de ${race.name}`}
          >
            <div className="flex flex-col leading-none">
              <span className="text-2xl font-extrabold tabular">{date.day}</span>
              <span className="text-[10px] font-bold tracking-[0.18em] text-text-secondary mt-1">{date.month}</span>
            </div>

            <span className={`program-code ${type.tone}`} title={type.label}>
              {type.code}
            </span>

            <div className="min-w-0">
              <p className="text-sm font-bold truncate group-hover:text-primary transition-colors">
                {race.name}
              </p>
              <p className="text-xs text-text-secondary truncate sm:hidden mt-0.5">
                {placeLabel(race.location, race.province)}
                {race.distance ? ` · ${race.distance}` : ""}
              </p>
              <p className="hidden sm:block text-xs text-text-secondary truncate mt-0.5">
                {type.label}
                {race.time ? ` · ${race.time}` : ""}
              </p>
            </div>

            <p className="hidden sm:block text-xs text-text-secondary truncate">
              {placeLabel(race.location, race.province)}
            </p>

            <p className="hidden sm:block text-sm font-bold tabular">
              {race.distance || <span className="text-xs font-normal text-text-tertiary">por confirmar</span>}
            </p>

            <ArrowUpRight
              size={16}
              className="text-text-tertiary group-hover:text-primary transition-colors justify-self-end"
              aria-hidden="true"
            />
          </Link>
        );
      })}
    </div>
  );
}
