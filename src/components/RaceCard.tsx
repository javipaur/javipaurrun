"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  Calendar,
  Clock,
  MapPin,
  Share2,
  Tag,
} from "lucide-react";
import { daysUntilLabel, formatDateShort } from "@/lib/utils";
import { dateParts, placeLabel, raceTypeCode } from "@/lib/program";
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
 * Hoja de programa: códigos de disciplina y cifras tabulares en vez de
 * tarjeta de catálogo. Conserva compare, share, tiempo e inscripción.
 */
export default function RaceCard({ race, index = 0 }: RaceCardProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [success, setSuccess] = useState(false);

  const type = raceTypeCode(race.type);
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
        className="program-sheet group relative flex flex-col animate-fade-in-up h-full border-l-[3px] border-l-border hover:border-l-primary"
        style={{ animationDelay: `${index * 60}ms` }}
      >
        {/* Enlace "stretched": cubre toda la hoja sin anidar <a> dentro de <a>. */}
        <Link
          href={`/carrera/${race.slug}`}
          className="absolute inset-0 z-0"
          aria-label={`Ver detalles de ${race.name}`}
        >
          <span className="sr-only">{race.name}</span>
        </Link>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className={`program-code ${type.tone}`} title={type.label}>
                {type.code}
              </span>
              <div className="flex flex-col leading-none">
                <span className="text-[10px] font-bold tracking-[0.18em] text-text-secondary">
                  {date.month}
                </span>
                <span className="text-3xl font-extrabold tabular leading-none mt-1">{date.day}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              {race.status === "CANCELADA" ? (
                <span className="chip !text-error !border-error">Cancelada</span>
              ) : race.status === "INSCRIPCIONES_ABIERTAS" ? (
                <span className="chip !text-success !border-success">Abiertas</span>
              ) : null}
              <span className="text-[11px] font-bold uppercase tracking-wide text-text-tertiary">
                {daysUntilLabel(race.date)}
              </span>
            </div>
          </div>

          <h3 className="mt-4 font-extrabold text-text-primary text-lg leading-snug line-clamp-2 tracking-[-0.02em] group-hover:text-primary transition-colors">
            {race.name}
          </h3>
          <p className="mt-1 text-xs text-text-secondary">
            {type.label}
            {race.distance ? ` · ${race.distance}` : " · distancia por confirmar"}
          </p>

          <div className="mt-4 space-y-2 text-xs text-text-secondary">
            <div className="flex items-center gap-2">
              <Calendar size={13} className="shrink-0 text-text-tertiary" aria-hidden="true" />
              <span>{formatDateShort(race.date)}</span>
              {race.time && (
                <>
                  <span className="text-text-tertiary" aria-hidden="true">·</span>
                  <Clock size={13} className="shrink-0 text-text-tertiary" aria-hidden="true" />
                  <span className="tabular">{race.time}</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={13} className="shrink-0 text-text-tertiary" aria-hidden="true" />
              <span className="truncate">{locationLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              <Tag size={13} className="shrink-0 text-text-tertiary" aria-hidden="true" />
              <span className={race.price ? "" : "text-text-tertiary"}>
                {race.price || "Precio por confirmar"}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 mt-auto pt-4 border-t border-border relative z-10">
            <span className="text-[11px] font-bold uppercase tracking-wide text-text-tertiary truncate">
              {locationLabel}
            </span>
            <div className="flex items-center gap-0.5">
              <button
                onClick={handleCompare}
                title="Comparar"
                aria-label={`Comparar ${race.name}`}
                className="p-1.5 text-text-secondary hover:text-primary transition-colors cursor-pointer"
              >
                <BarChart3 size={14} />
              </button>
              <button
                onClick={handleShare}
                title="Compartir"
                aria-label={`Compartir ${race.name}`}
                className="p-1.5 text-text-secondary hover:text-primary transition-colors cursor-pointer"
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
                className="p-1.5 text-text-secondary hover:text-primary transition-colors cursor-pointer"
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
                  className="ticket-tab !px-3 !py-2 !text-[11px]"
                >
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              )}
            </div>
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
