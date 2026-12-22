import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { dateParts, placeLabel } from "@/lib/program";
import { getRaceTypeLabel } from "@/lib/utils";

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
 * Fila de calendario: badge de fecha asfalto, nombre, disciplina/distancia
 * y lugar. Igual criterio en portada, calendario y paginación.
 */
export default function RaceLedger({
  races,
  groupByMonth = false,
}: {
  races: LedgerRace[];
  groupByMonth?: boolean;
}) {
  if (races.length === 0) return null;

  const monthKeyOf = (date: Date | string) => {
    const d = new Date(date);
    return `${d.getFullYear()}-${d.getMonth()}`;
  };

  return (
    <div className="border-t border-border">
      {races.map((race, i) => {
        const date = dateParts(race.date);
        const place = placeLabel(race.location, race.province);
        const d = new Date(race.date);
        const monthKey = monthKeyOf(race.date);
        const showMonth = groupByMonth && (i === 0 || monthKey !== monthKeyOf(races[i - 1].date));
        const monthLabel = new Intl.DateTimeFormat("es-ES", {
          month: "long",
          year: "numeric",
        }).format(d);

        return (
          <div key={race.id}>
            {showMonth && (
              <h2 className="border-b border-border pt-8 pb-3 font-display text-[24px] font-extrabold uppercase tracking-[0.01em] text-text-primary first:pt-0">
                {monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)}
              </h2>
            )}
            <Link
              href={`/carrera/${race.slug}`}
              className="program-row group grid grid-cols-[3.5rem_minmax(0,1fr)_1.25rem] sm:grid-cols-[3.5rem_minmax(0,1fr)_11rem_7rem_1.25rem] items-center gap-3 px-1 py-4"
              aria-label={`Ver ficha de ${race.name}`}
            >
              <span className="date-badge" aria-hidden="true">
                <span className="date-badge-day">{date.day}</span>
                <span className="date-badge-month">{date.month}</span>
              </span>

              <div className="min-w-0">
                <p className="line-clamp-2 text-[15px] font-bold leading-[1.3] text-text-primary group-hover:text-primary transition-colors">
                  {race.name}
                </p>
                <p className="mt-0.5 truncate text-[13px] font-semibold text-text-tertiary">
                  {getRaceTypeLabel(race.type)}
                  {race.distance ? ` · ${race.distance}` : ""}
                  {race.time ? ` · ${race.time}` : ""}
                </p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-[13px] text-text-tertiary sm:hidden">
                  <MapPin size={12} className="shrink-0" aria-hidden="true" />
                  <span className="truncate">{place}</span>
                </p>
              </div>

              <p className="hidden sm:flex items-center gap-1 truncate text-[13px] text-text-tertiary">
                <MapPin size={13} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{place}</span>
              </p>

              <p className="hidden sm:block text-right text-[13px] font-bold text-text-secondary tabular">
                {race.distance || <span className="font-normal text-text-tertiary">por confirmar</span>}
              </p>

              <ArrowUpRight
                size={16}
                className="text-text-tertiary group-hover:text-primary transition-colors justify-self-end"
                aria-hidden="true"
              />
            </Link>
          </div>
        );
      })}
    </div>
  );
}
