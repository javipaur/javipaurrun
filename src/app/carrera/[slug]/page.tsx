import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate, getRaceTypeLabel } from "@/lib/utils";
import { startOfToday } from "@/lib/time";
import { dateParts } from "@/lib/program";
import { envSiteUrl } from "@/lib/site-url";
import { EventJsonLd } from "@/components/JsonLd";
import RaceDetailClient from "./RaceDetailClient";
import RaceHeroImage from "./RaceHeroImage";
import RelatedRaces from "@/components/RelatedRaces";
import Breadcrumbs from "@/components/Breadcrumbs";
import SpectatorGuide from "@/components/SpectatorGuide";
import ShareButtons from "@/components/ShareButtons";
import { Calendar, Clock, ExternalLink, MapPin, Tag } from "lucide-react";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 3600;

/**
 * Las fichas proximas se prerenderizan (las que reciben trafico de busqueda);
 * el resto de las 2.200 carreras se generan bajo demanda y se cachean igual.
 * Sin esta funcion la ruta responde `Cache-Control: no-store` y no hay ISR.
 */
export async function generateStaticParams() {
  try {
    const races = await prisma.race.findMany({
      where: { pendingReview: false, date: { gte: startOfToday() } },
      orderBy: { date: "asc" },
      select: { slug: true },
      take: 500,
    });
    return races.map((race) => ({ slug: race.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const race = await prisma.race.findUnique({ where: { slug } });
  if (!race) return { title: "Carrera no encontrada" };

  return {
    title: race.name,
    description:
      race.description?.slice(0, 160) ||
      `${race.name} el ${formatDate(race.date)} en ${race.location}, ${race.province}. ${race.distance ? `Distancia: ${race.distance}.` : ""} ${race.type}`,
    alternates: { canonical: `/carrera/${race.slug}` },
    openGraph: {
      url: `/carrera/${race.slug}`,
      ...(race.image ? { images: [{ url: race.image, width: 1200, height: 630 }] } : {}),
    },
  };
}

export default async function RaceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const race = await prisma.race.findUnique({ where: { slug } });

  if (!race) notFound();

  const [related, event] = await Promise.all([
    prisma.race.findMany({
      where: {
        id: { not: race.id },
        date: { gte: startOfToday() },
        OR: [
          { province: race.province },
          { type: race.type },
        ],
      },
      orderBy: { date: "asc" },
      take: 4,
    }),
    prisma.event.findFirst({
      where: { raceId: race.id },
      include: { checkpoints: { orderBy: { order: "asc" } } },
    }),
  ]);

  const spectatorPoints = event?.checkpoints?.length
    ? event.checkpoints.map((cp) => ({
        id: cp.id,
        label: cp.name,
        km: cp.km,
        tip: cp.lat != null && cp.lng != null ? "Punto oficial del recorrido." : "Punto del recorrido.",
        lat: cp.lat,
        lng: cp.lng,
      }))
    : undefined;

  const isPast = new Date(race.date) < new Date();
  const typeLabel = getRaceTypeLabel(race.type);
  const date = dateParts(race.date);

  return (
    <>
      <EventJsonLd
        name={race.name}
        date={race.date.toISOString()}
        endDate={race.endDate ? race.endDate.toISOString() : null}
        location={race.location}
        province={race.province}
        url={race.url}
        description={race.description}
        image={race.image}
        status={race.status}
        price={race.price}
        type={race.type}
      />

      <section className="race-hero text-chalk border-b border-carbon-line">
        <div className="mx-auto max-w-[1288px] px-4 py-8 sm:px-6 sm:py-12">
          <div className="text-chalk/60 [&_a]:text-chalk/70 [&_span]:text-chalk/50">
            <Breadcrumbs
              items={[
                { href: "/calendario", label: "Calendario" },
                { label: race.name },
              ]}
            />
          </div>

          <div className="mt-8 flex flex-wrap items-start gap-5">
            <span className="date-badge !h-16 !w-16" aria-hidden="true">
              <span className="date-badge-day !text-[30px]">{date.day}</span>
              <span className="date-badge-month">{date.month}</span>
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-pill border border-white/15 bg-white/5 px-3 py-1 text-[12px] font-semibold text-chalk/90">
                  {typeLabel}
                </span>
                {race.distance && (
                  <span className="inline-flex items-center rounded-pill border border-white/15 bg-white/5 px-3 py-1 text-[12px] font-semibold tabular text-chalk/90">
                    {race.distance}
                  </span>
                )}
                {race.status === "INSCRIPCIONES_ABIERTAS" && (
                  <span className="inline-flex items-center rounded-pill bg-[#e7f5ea] px-3 py-1 text-[12px] font-bold text-success">
                    Inscripción abierta
                  </span>
                )}
                {race.status === "CANCELADA" && (
                  <span className="inline-flex items-center rounded-pill bg-error px-3 py-1 text-[12px] font-bold text-white">
                    Cancelada
                  </span>
                )}
              </div>
              <h1 className="display-title mt-4 text-[38px] sm:text-[50px] lg:text-[58px] text-chalk">
                {race.name}
              </h1>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-primary-light">
                <Calendar size={13} aria-hidden="true" /> Fecha
              </p>
              <p className="mt-1.5 text-[14px] font-semibold text-chalk">
                <time dateTime={race.date.toISOString().slice(0, 10)}>{formatDate(race.date)}</time>
                {race.endDate && <span className="text-chalk/60"> — {formatDate(race.endDate)}</span>}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-primary-light">
                <Clock size={13} aria-hidden="true" /> Hora
              </p>
              <p className="mt-1.5 text-[14px] font-semibold text-chalk tabular">
                {race.time || "Por confirmar"}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-primary-light">
                <MapPin size={13} aria-hidden="true" /> Lugar
              </p>
              <p className="mt-1.5 truncate text-[14px] font-semibold text-chalk">
                {race.location}, {race.province}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-primary-light">
                <Tag size={13} aria-hidden="true" /> Precio
              </p>
              <p className="mt-1.5 truncate text-[14px] font-semibold text-chalk">
                {race.price || "Por confirmar"}
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            {race.url && (
              <a
                href={race.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ticket-tab"
              >
                <ExternalLink size={15} aria-hidden="true" />
                {isPast ? "Ver resultado" : "Inscribirme"}
              </a>
            )}
            <Link
              href="/calendario"
              className="inline-flex items-center gap-2 rounded-[10px] border border-carbon-line bg-white/5 px-4 py-3 text-[13px] font-bold text-chalk hover:bg-white/10 transition-colors"
            >
              Calendario
            </Link>
            <div className="rounded-[10px] border border-carbon-line bg-white/5 px-2 py-1">
              <ShareButtons
                url={`${envSiteUrl()}/carrera/${race.slug}`}
                title={race.name}
                compact
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1288px] px-4 py-8 sm:px-6 md:py-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0 space-y-6">
            {race.image && (
              <div className="overflow-hidden rounded-[22px] border border-border bg-surface p-2">
                <div className="overflow-hidden rounded-[16px]">
                  <RaceHeroImage src={race.image} alt={race.name} />
                </div>
              </div>
            )}

            <div className="rounded-[22px] border border-border bg-surface p-6 md:p-8">
              <p className="section-eyebrow mb-3">Descripción</p>
              {race.description ? (
                <p className="text-text-secondary text-sm leading-relaxed whitespace-pre-wrap">
                  {race.description}
                </p>
              ) : (
                <p className="text-text-secondary text-sm leading-relaxed">
                  {race.name} se celebra el {formatDate(race.date)} en {race.location} ({race.province}).
                  {race.distance ? ` La prueba tiene una distancia de ${race.distance}.` : ""}{" "}
                  Consulta la información oficial del organizador para horarios, recorrido y detalles de la inscripción.
                </p>
              )}
              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  href={`/calendario?tipo=${encodeURIComponent(race.type)}`}
                  className="chip !normal-case !tracking-normal !text-xs !text-primary !border-primary"
                >
                  Más {typeLabel.toLowerCase()}
                </Link>
                <Link
                  href={`/calendario?provincia=${encodeURIComponent(race.province)}`}
                  className="chip !normal-case !tracking-normal !text-xs"
                >
                  Más en {race.province}
                </Link>
                {race.latitude != null && race.longitude != null && (
                  <Link href="/mapa" className="chip !normal-case !tracking-normal !text-xs">
                    Ver en mapa
                  </Link>
                )}
              </div>
            </div>

            {/* Talón del acompañante: la guía Animar sigue siendo la misma. */}
            <section id="animar" className="animar-stub scroll-mt-24" aria-label="Guía para animar">
              <p className="program-kicker !text-primary mb-3">Talón acompañantes · Animar</p>
              <SpectatorGuide
                raceName={race.name}
                distance={race.distance}
                startTime={race.time}
                latitude={race.latitude}
                longitude={race.longitude}
                location={`${race.location}, ${race.province}`}
                points={spectatorPoints}
              />
            </section>

            <RaceDetailClient race={race} />
          </div>

          <aside className="space-y-6">
            <div className="rounded-[22px] border border-border bg-surface p-6">
              <p className="section-eyebrow mb-3">Ficha rápida</p>
              <dl className="divide-y divide-border text-sm">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-text-tertiary">Disciplina</dt>
                  <dd className="font-bold text-right">{typeLabel}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-text-tertiary">Distancia</dt>
                  <dd className="font-bold text-right tabular">{race.distance || "Por confirmar"}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-text-tertiary">Precio</dt>
                  <dd className="font-bold text-right">{race.price || "Por confirmar"}</dd>
                </div>
                {race.source && (
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-text-tertiary">Fuente</dt>
                    <dd className="font-bold text-right">{race.source}</dd>
                  </div>
                )}
              </dl>
            </div>
          </aside>
        </div>

        <div className="mt-10">
          <RelatedRaces races={related} />
        </div>
      </div>
    </>
  );
}
