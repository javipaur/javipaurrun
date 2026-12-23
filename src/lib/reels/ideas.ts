import { absoluteUrl, envSiteUrl } from "@/lib/site-url";
import type { ReelCandidate, ReelKind } from "./types";

export interface IdeaContext {
  now: Date;
  recentSlugs: string[];
  metricsByHook?: Record<string, number>;
}

export interface RaceIdeaInput {
  name: string;
  slug: string;
  date: Date;
  province: string;
  distanceKm: number | null;
  type: string;
  url?: string | null;
}

export interface IdeaInput extends IdeaContext {
  races: RaceIdeaInput[];
  excludeSlugs?: string[];
}

type CuratedIdea = Omit<ReelCandidate, "raceDate">;

const CURATED_IDEAS: CuratedIdea[] = [
  {
    slug: "maraton-1896",
    kind: "HISTORIA",
    title: "El primer maratón olímpico",
    hook: "¿Quién ganó el primer maratón? 🏅",
    stamp: "📌 Atenas, 1896",
    facts: [
      "El recorrido unía Maratón con Atenas: unos 40 kilómetros.",
      "Spyridon Louis, un pastor de 24 años, llegó el primero.",
      "Su marca fue 2h58:50 y se convirtió en héroe nacional.",
    ],
    twist: "El favorito abandonó a mitad de carrera.",
    cta: "¿Lo sabías? Te leo en comentarios 👇",
    sourceUrl: "https://es.wikipedia.org/wiki/Marat%C3%B3n_en_los_Juegos_Ol%C3%ADmpicos_de_1896",
    sourceLabel: "Wikipedia · Maratón en Atenas 1896",
  },
  {
    slug: "maraton-lorz-1904",
    kind: "HISTORIA",
    title: "El maratón que se ganó en coche",
    hook: "El ganador cruzó en coche 🚗",
    stamp: "📌 San Luis, 1904",
    facts: [
      "Fred Lorz iba primero, pero subió a un coche durante la carrera.",
      "Cruzó la meta antes que nadie y le dieron la medalla.",
      "Al confesarlo, fue descalificado y llegó la queja.",
    ],
    twist: "El ganador real, Thomas Hicks, tomó brandy y estricnina.",
    cta: "¿Te imaginas esta escena hoy? 👇",
    sourceUrl: "https://en.wikipedia.org/wiki/Athletics_at_the_1904_Summer_Olympics_%E2%80%93_Men%27s_marathon",
    sourceLabel: "Wikipedia · Maratón de San Luis 1904",
  },
  {
    slug: "kathrine-switzer-1967",
    kind: "HISTORIA",
    title: "La dorsal que no debía existir",
    hook: "Se inscribió como K. V. Switzer 😳",
    stamp: "📌 Boston, 1967",
    facts: [
      "Las mujeres no podían inscribirse en el maratón de Boston.",
      "Kathrine Switzer usó sus iniciales en la solicitud.",
      "Un director intentó arrancarle el dorsal durante la carrera.",
    ],
    twist: "La categoría femenina oficial no llegó hasta 1972.",
    cta: "¿Conocías esta historia? Te leo 👇",
    sourceUrl: "https://en.wikipedia.org/wiki/Kathrine_Switzer",
    sourceLabel: "Wikipedia · Kathrine Switzer",
  },
  {
    slug: "sub-2-oficial",
    kind: "HISTORIA",
    title: "El maratón de las dos horas",
    hook: "¿Es posible correr 42 km en 1:59? ⏱️",
    stamp: "📌 Viena, 2019",
    facts: [
      "Eliud Kipchoge completó 42,195 km en 1:59:40.",
      "No fue récord: era un evento de exhibición.",
      "El récord oficial sigue siendo más lento por las reglas vigentes.",
    ],
    twist: "El ritmo era 2:50 por kilómetro durante casi dos horas.",
    cta: "¿Lo veremos algún día en una carrera oficial? 👇",
    sourceUrl: "https://en.wikipedia.org/wiki/Ineos_1:59_Challenge",
    sourceLabel: "Wikipedia · Ineos 1:59 Challenge",
  },
  {
    slug: "mito-agujetas",
    kind: "MITO",
    title: "Las agujetas no son ácido láctico",
    hook: "Spoiler: no es ácido láctico 🧪",
    facts: [
      "El lactato desaparece de la sangre en menos de una hora.",
      "Las agujetas aparecen entre 12 y 72 horas después.",
      "La causa es el daño microscópico en la fibra muscular.",
    ],
    twist: "Lo que duele es la inflamación, no el ácido.",
    cta: "¿Te han salido bajando una cuesta? 👇",
    sourceUrl: "https://es.wikipedia.org/wiki/Dolor_muscular_de_aparici%C3%B3n_tard%C3%ADa",
    sourceLabel: "Wikipedia · Dolor muscular de aparición tardía",
  },
  {
    slug: "mito-cafeina",
    kind: "MITO",
    title: "La cafeína no te da energía",
    hook: "¿Café antes de correr? Spoiler ☕",
    facts: [
      "La cafeína prácticamente no aporta calorías.",
      "Se parece a la adenosina y ocupa su sitio.",
      "Por eso retrasa la sensación de fatiga, no la elimina.",
    ],
    twist: "Tu depósito de glucógeno sigue exactamente igual.",
    cta: "¿Tomas café antes de tus carreras? 👇",
    sourceUrl: "https://es.wikipedia.org/wiki/Cafe%C3%ADna",
    sourceLabel: "Wikipedia · Cafeína",
  },
  {
    slug: "mito-estiramientos",
    kind: "MITO",
    title: "Estirar antes no previene lesiones",
    hook: "¿Estiras antes de correr? 🤔",
    facts: [
      "El estiramiento estático previo no reduce las lesiones.",
      "Lo que sí ayuda es calentar con movimiento.",
      "Guarda los estiramientos para después, sin dolor.",
    ],
    twist: "El músculo frío no se vuelve más flexible por forcejar.",
    cta: "¿Cuál es tu rutina antes de salir? 👇",
    sourceUrl: "https://en.wikipedia.org/wiki/Stretching",
    sourceLabel: "Wikipedia · Stretching",
  },
];

function normalizedScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function scoreCandidate(candidate: ReelCandidate, context: IdeaContext): number {
  let score = 48;

  if (/^https:\/\//.test(candidate.sourceUrl)) score += 22;
  else score -= 100;

  const recent = new Set(context.recentSlugs.map((slug) => slug.toLowerCase()));
  if (recent.has(candidate.slug.toLowerCase())) score -= 45;

  if (candidate.raceDate) {
    const days = (candidate.raceDate.getTime() - context.now.getTime()) / 86_400_000;
    if (days >= 0 && days <= 14) score += 18;
    else if (days < 0) score -= 15;
  }

  const engagement = context.metricsByHook?.[candidate.hook] ?? 0;
  score += Math.max(0, Math.min(15, Math.round(engagement / 100)));

  if (candidate.kind === "HISTORIA") score += 4;
  return normalizedScore(score);
}

function raceToCandidate(race: RaceIdeaInput): ReelCandidate {
  const distance = race.distanceKm ? `${race.distanceKm} km` : race.type.toLowerCase();
  const sourceUrl = race.url || absoluteUrl(envSiteUrl(), `carrera/${race.slug}`);

  return {
    slug: `carrera-${race.slug}`,
    kind: "CARRERA",
    title: `Tu próxima carrera: ${race.name}`,
    hook: `¿Te animas a ${distance} en ${race.province}? 🏃`,
    stamp: `📅 ${new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long" }).format(race.date)}`,
    facts: [
      `${race.name} se celebra en ${race.province}.`,
      `La distancia es ${distance}.`,
      "Tienes toda la información en RunHub.",
    ],
    twist: "Inscripción, horario y recorrido, en un solo sitio.",
    cta: "¿Te apuntas? Te leo en comentarios 👇",
    sourceUrl,
    sourceLabel: "RunHub · Calendario de carreras",
    raceDate: race.date,
  };
}

export function selectIdea(input: IdeaInput): (ReelCandidate & { score: number }) | null {
  const excluded = new Set((input.excludeSlugs ?? []).map((slug) => slug.toLowerCase()));
  const curated: ReelCandidate[] = CURATED_IDEAS;
  const candidates = [...curated, ...input.races.map(raceToCandidate)].filter(
    (candidate) => !excluded.has(candidate.slug.toLowerCase())
  );

  const ranked = candidates
    .map((candidate) => ({
      ...candidate,
      score: scoreCandidate(candidate, {
        now: input.now,
        recentSlugs: input.recentSlugs,
        metricsByHook: input.metricsByHook,
      }),
    }))
    .filter((candidate) => candidate.score > 0)
    .sort((a, b) => b.score - a.score);

  return ranked[0] ?? null;
}

export function isReelKind(value: string): value is ReelKind {
  return value === "HISTORIA" || value === "MITO" || value === "CARRERA";
}
