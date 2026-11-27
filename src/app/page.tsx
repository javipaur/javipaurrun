import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import RaceLedger from "@/components/RaceLedger";
import ProgramCover from "@/components/ProgramCover";
import BlogCard from "@/components/BlogCard";
import NewsletterForm from "@/components/NewsletterForm";
import NearbyRaces from "@/components/NearbyRaces";
import { EventJsonLd } from "@/components/JsonLd";
import { ArrowRight, ChevronRight, Mail, MapPin } from "lucide-react";
import { upcomingWhere, getProvinceDirectory } from "@/lib/races";
import { RACE_TYPE_LANDINGS } from "@/lib/race-types";
import { raceTypeCode } from "@/lib/program";

export const revalidate = 3600;

export const metadata: Metadata = {
  // El sufijo "| RunHub" lo añade la plantilla del layout raíz.
  title: "Carreras en España: calendario y buscador | RunHub",
  description:
    "Encuentra carreras de todo tipo en España: running, trail, ciclismo, triatlón, natación, híbridos y más, gratis y de pago. Busca por provincia, distancia y disciplina, descubre carreras cerca de ti y consulta la guía Animar.",
  keywords: [
    "carreras España",
    "calendario de carreras",
    "carreras cerca de mí",
    "carreras de running",
    "trail",
    "ciclismo",
    "triatlón",
    "natación",
    "hyrox",
    "inscripciones carreras",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "RunHub — Calendario y buscador de carreras en España",
    description:
      "Todas las carreras de España en un solo sitio: por disciplina, provincia y cercanía, con guía para animar en carrera.",
    url: "/",
    siteName: "RunHub",
    type: "website",
    locale: "es_ES",
  },
  twitter: {
    card: "summary_large_image",
    title: "RunHub — Calendario y buscador de carreras en España",
    description: "Carreras de todo tipo en España, cerca de ti y con guía para animar.",
  },
};

export default async function Home() {
  const [featuredRaces, raceCounts, latestPosts, directory, openRaces, gpsRaces] = await Promise.all([
    prisma.race.findMany({
      where: upcomingWhere(),
      orderBy: { date: "asc" },
      take: 6,
    }),
    prisma.race.groupBy({ by: ["type"], where: { pendingReview: false }, _count: true }),
    prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    getProvinceDirectory(),
    prisma.race.count({
      where: upcomingWhere({ url: { not: null } }),
    }),
    prisma.race.findMany({
      where: upcomingWhere({
        latitude: { not: null },
        longitude: { not: null },
        location: { not: "Por determinar" },
      }),
      orderBy: { date: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        type: true,
        distance: true,
        location: true,
        province: true,
        date: true,
        latitude: true,
        longitude: true,
      },
    }),
  ]);

  const typeCountMap: Record<string, number> = {};
  raceCounts.forEach((r) => {
    typeCountMap[r.type] = r._count;
  });

  const totalRaces = directory.upcomingTotal;
  const totalProvinces = directory.provinceCount;

  const nearbyRaceData = gpsRaces.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    type: r.type,
    distance: r.distance,
    location: r.location,
    province: r.province,
    date: r.date.toISOString(),
    latitude: r.latitude as number,
    longitude: r.longitude as number,
  }));

  const categories = RACE_TYPE_LANDINGS.map((landing) => ({
    type: landing.type ?? "ASFALTO",
    slug: landing.slug,
    label: landing.label,
    path: `/carreras/tipo/${landing.slug}`,
  })).filter((cat) => (typeCountMap[cat.type] || 0) > 0);

  return (
    <div>
      {featuredRaces.slice(0, 3).map((race) => (
        <EventJsonLd
          key={race.id}
          name={race.name}
          date={race.date.toISOString()}
          location={race.location}
          province={race.province}
          url={race.url}
          description={race.description}
          image={race.image}
          type={race.type}
        />
      ))}

      <ProgramCover
        races={featuredRaces}
        total={totalRaces}
        provinces={totalProvinces}
        openRaces={openRaces}
      />

      {/* Estado del directorio: cobertura real, sin inventar métricas */}
      <section className="py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <p className="section-eyebrow mb-2">El directorio en cifras</p>
              <h2 className="section-title">Lo que hay hoy en RunHub</h2>
            </div>
            <Link
              href="/completitud"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              Cómo medimos la cobertura <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { value: totalRaces.toLocaleString("es-ES"), label: "Carreras próximas" },
              { value: totalProvinces.toLocaleString("es-ES"), label: "Provincias cubiertas" },
              { value: openRaces.toLocaleString("es-ES"), label: "Con inscripción online" },
            ].map((stat) => (
              <div key={stat.label} className="stats-card">
                <p className="text-4xl md:text-5xl font-extrabold tabular leading-none">{stat.value}</p>
                <p className="mt-3 text-xs font-bold uppercase tracking-wide text-text-secondary">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-text-secondary sm:hidden">
            <Link href="/completitud" className="font-bold text-primary hover:underline">
              Cómo medimos la cobertura →
            </Link>
          </p>
        </div>
      </section>

      {/* Leyenda de disciplinas */}
      {categories.length > 0 && (
        <section className="border-y border-border bg-surface py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <p className="program-kicker mb-4">Disciplinas · índice</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const code = raceTypeCode(cat.type);
                return (
                  <Link key={cat.slug} href={cat.path} className="chip !normal-case !tracking-normal !text-xs">
                    <span className={`program-code !h-5 !w-5 !text-[9px] ${code.tone}`} aria-hidden="true">
                      {code.code}
                    </span>
                    <span className="font-bold">{cat.label}</span>
                    <span className="tabular text-text-tertiary">{typeCountMap[cat.type]}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Carreras cerca de ti */}
      {nearbyRaceData.length > 0 && (
        <section className="py-10 md:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="mb-6">
              <p className="section-eyebrow mb-2 flex items-center gap-2">
                <MapPin size={13} aria-hidden="true" /> Cercanía
              </p>
              <h2 className="section-title">Carreras cerca de ti</h2>
              <p className="text-text-secondary text-sm mt-2">
                Activa tu ubicación para ver los próximos eventos más próximos a tu posición.
              </p>
            </div>
            <NearbyRaces races={nearbyRaceData} />
          </div>
        </section>
      )}

      {/* Próximas carreras: libro de carreras, no tarjetas */}
      <section className="py-10 md:py-14 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="section-eyebrow mb-2">Calendario</p>
              <h2 className="section-title">Próximas carreras</h2>
            </div>
            <Link href="/calendario" className="btn-secondary hidden sm:inline-flex">
              Ver todas <ChevronRight size={15} aria-hidden="true" />
            </Link>
          </div>
          {featuredRaces.length > 0 ? (
            <RaceLedger races={featuredRaces} />
          ) : (
            <div className="program-sheet p-10 text-center text-sm text-text-secondary">
              No hay carreras próximas disponibles.
            </div>
          )}
          <div className="mt-6 sm:hidden">
            <Link href="/calendario" className="btn-primary w-full justify-center">
              Ver todas las carreras <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Blog */}
      {latestPosts.length > 0 && (
        <section className="py-10 md:py-14 border-y border-border bg-surface">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="section-eyebrow mb-2">Blog</p>
                <h2 className="section-title">Últimos del blog</h2>
              </div>
              <Link href="/blog" className="btn-secondary hidden sm:inline-flex">
                Ver blog <ChevronRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {latestPosts.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter: campo azul, sin degradados ni burbujas */}
      <section className="py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="program-field px-6 py-10 md:px-12 md:py-14 text-center">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white/75">
              <Mail size={14} aria-hidden="true" /> Newsletter semanal
            </p>
            <h2 className="mt-4 text-2xl md:text-4xl font-extrabold tracking-tight text-balance">
              No te pierdas ni una carrera
            </h2>
            <p className="mt-3 text-sm md:text-base text-white/80 max-w-xl mx-auto leading-relaxed">
              Nuevas carreras, plazas de inscripción que abren y consejos para correr mejor. Un email a la semana.
            </p>
            <div className="mt-7 mx-auto max-w-lg bg-background p-2 text-text-primary">
              <NewsletterForm />
            </div>
            <p className="mt-4 text-xs text-white/70">
              Un solo email a la semana. Puedes darte de baja cuando quieras.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
