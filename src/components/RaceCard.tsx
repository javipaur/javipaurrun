"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  Clock,
  MapPin,
  Share2,
} from "lucide-react";
import { daysUntilLabel, formatDateShort, getRaceTypeLabel } from "@/lib/utils";
import { dateParts, placeLabel } from "@/lib/program";
import RaceResultForm from "./RaceResultForm";

export interface RaceCardRace {
  id: string;
  name: string;
  slug: string;
  type: string;
  distance?: string | null;
  location: string;
  province: string;
  date: Date | string;
  time?: string | null;
  description?: string | null;
  url?: string | null;
  price?: string | null;
  image?: string | null;
  status?: string | null;
}

interface RaceCardProps {
  race: RaceCardRace;
  index?: number;
}

/**
 * Ficha compacta de carrera: badge de fecha sobre asfalto, título y lugar,
 * con el estado de inscripción y acciones sin abandonar la tarjeta.
 */
export default function RaceCard({ race, index = 0 }: RaceCardProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [success, setSuccess] = useState(false);

  const date = dateParts(race.date);
  const locationLabel = placeLabel(race.location, race.province);

  function handleShare(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const url = window.location.origin + "/carrera/" + race.slug;
    const text = `${race.name} - ${formatDateShort(race.date)} en ${locationLabel}`;
    if (navigator.share) {
      navigator.share({ title: race.name, text, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
    }
  }

  function handleCompare(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const params = new URLSearchParams(window.location.search);
    const existing = params.get("ids") || "";
    const ids = existing ? existing.split(",") : [];
    if (!ids.includes(race.id)) {
      ids.push(race.id);
    }
    if (ids.length >= 2) {
      router.push(`/comparar?ids=${ids.slice(0, 3).join(",")}`);
    } else {
      const url = new URL(window.location.href);
      url.searchParams.set("ids", ids.join(","));
      window.history.replaceState({}, "", url.toString());
    }
  }

  return (
    <>
      <article
        className="card-premium group relative flex animate-fade-in-up h-full flex-col rounded-[14px] p-3"
        style={{ animationDelay: `${index * 45}ms` }}
      >
        <Link
          href={`/carrera/${race.slug}`}
          className="absolute inset-0 z-0"
          aria-label={`Ver detalles de ${race.name}`}
        >
          <span className="sr-only">{race.name}</span>
        </Link>

        <div className="flex min-w-0 items-start gap-3">
          <span className="date-badge" aria-hidden="true">
            <span className="date-badge-day">{date.day}</span>
            <span className="date-badge-month">{date.month}</span>
          </span>

          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-[15px] font-bold leading-[1.3] text-text-primary group-hover:text-primary transition-colors">
              {race.name}
            </h3>
            <p className="mt-1 text-[13px] font-semibold text-text-tertiary">
              {getRaceTypeLabel(race.type)}
              {race.distance ? ` · ${race.distance}` : ""}
            </p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-[13px] font-normal text-text-tertiary">
              <MapPin size={12} className="shrink-0" aria-hidden="true" />
              <span className="truncate">{locationLabel}</span>
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-3 flex items-center justify-between gap-2 border-t border-border-light pt-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            {race.status === "CANCELADA" ? (
              <span className="inline-flex items-center rounded-pill bg-error/10 px-2.5 py-1 text-[11px] font-bold text-error">
                Cancelada
              </span>
            ) : race.status === "INSCRIPCIONES_ABIERTAS" ? (
              <span className="inline-flex items-center rounded-pill bg-[#e7f5ea] px-2.5 py-1 text-[11px] font-bold text-success">
                Inscripción abierta
              </span>
            ) : (
              <span className="inline-flex items-center rounded-pill bg-surface-secondary px-2.5 py-1 text-[11px] font-semibold text-text-tertiary">
                Inscripción cerrada
              </span>
            )}
            <span className="text-[11px] font-semibold text-text-tertiary">
              {daysUntilLabel(race.date)}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              onClick={handleCompare}
              title="Comparar"
              aria-label={`Comparar ${race.name}`}
              className="p-1.5 text-text-tertiary hover:text-primary transition-colors cursor-pointer"
            >
              <BarChart3 size={14} />
            </button>
            <button
              onClick={handleShare}
              title="Compartir"
              aria-label={`Compartir ${race.name}`}
              className="p-1.5 text-text-tertiary hover:text-primary transition-colors cursor-pointer"
            >
              <Share2 size={14} />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowForm(true);
              }}
              title={success ? "Tiempo registrado" : "Registrar tiempo"}
              aria-label={`Registrar tiempo de ${race.name}`}
              className="p-1.5 text-text-tertiary hover:text-primary transition-colors cursor-pointer"
            >
              <Clock size={14} />
              {success && <span className="sr-only">Registrado</span>}
            </button>
            {race.url && (
              <a
                href={race.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                aria-label={`Inscripción de ${race.name}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-carbon hover:bg-primary-light transition-colors"
              >
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </article>

      {showForm && (
        <RaceResultForm
          raceId={race.id}
          raceName={race.name}
          onClose={() => setShowForm(false)}
          onSuccess={() => setSuccess(true)}
        />
      )}
    </>
  );
}
