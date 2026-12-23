import { absoluteUrl, envSiteUrl } from "@/lib/site-url";
import type { ReelBeat, ReelCandidate, ReelScript } from "./types";

const CAPTION_BASE = "Curiosidades del running, sin humo. ";
const UTM = "?utm_source=instagram&utm_medium=reel&utm_campaign=runhub";

function beat(startSec: number, endSec: number, visual: string, onScreen: string, narration: string): ReelBeat {
  return { startSec, endSec, visual, onScreen, narration };
}

function shorten(text: string, max = 58): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export function buildScript(candidate: ReelCandidate, score = 0): ReelScript {
  const beats: ReelBeat[] = [];

  if (candidate.kind === "HISTORIA") {
    const stamp = candidate.stamp ?? "📌 Historia real";
    beats.push(
      beat(0, 3, "Tarjeta negra con año gigante", candidate.hook, candidate.hook),
      beat(3, 6, "Sello de historia", stamp, stamp),
      beat(6, 10, "Foto de archivo · 1", shorten(candidate.facts[0] ?? ""), candidate.facts[0] ?? ""),
      beat(10, 14, "Mapa o retrato · 2", shorten(candidate.facts[1] ?? ""), candidate.facts[1] ?? ""),
      beat(14, 18, "Cifra en pantalla", shorten(candidate.facts[2] ?? ""), candidate.facts[2] ?? ""),
      beat(18, 22, "Giro de la historia", shorten(candidate.twist), candidate.twist),
      beat(22, 26, "Logo RunHub", candidate.cta, candidate.cta)
    );
  } else if (candidate.kind === "MITO") {
    beats.push(
      beat(0, 3, "Texto grande + voz", candidate.hook, candidate.hook),
      beat(3, 9, "B-roll corriendo", shorten(candidate.facts[0] ?? ""), candidate.facts[0] ?? ""),
      beat(9, 15, "Esquema sencillo", shorten(candidate.facts[1] ?? ""), candidate.facts[1] ?? ""),
      beat(15, 21, "Tarjeta de evidencia", shorten(candidate.facts[2] ?? ""), candidate.facts[2] ?? ""),
      beat(21, 26, "Aplicación práctica", shorten(candidate.twist), candidate.twist)
    );
    beats.push(beat(26, 30, "Logo RunHub", candidate.cta, candidate.cta));
  } else {
    beats.push(
      beat(0, 3, "Tarjeta con el nombre de la carrera", candidate.hook, candidate.hook),
      beat(3, 7, "Calendario RunHub", candidate.stamp ?? "📅 Próximamente", `Fecha: ${candidate.stamp ?? "próximamente"}`),
      beat(7, 13, "Captura de la ficha", shorten(candidate.facts[0] ?? ""), candidate.facts[0] ?? ""),
      beat(13, 19, "Distancia y provincia", shorten(candidate.facts[1] ?? ""), candidate.facts[1] ?? "")
    );
    beats.push(beat(19, 25, "Mapa de la zona", candidate.twist, candidate.twist));
    beats.push(beat(25, 28, "Logo RunHub", candidate.cta, candidate.cta));
  }

  const durationSec = beats[beats.length - 1]?.endSec ?? 25;
  const hashtags = ["#running", "#runhub", "#curiosidadesdelrunning", "#carreras"];
  const sourceLink = candidate.sourceUrl
    ? ` Fuente: ${candidate.sourceLabel} ${candidate.sourceUrl}`
    : "";
  const webLink = absoluteUrl(envSiteUrl(), `carrera/${candidate.slug}`) + UTM;

  return {
    slug: candidate.slug,
    kind: candidate.kind,
    title: candidate.title,
    hook: candidate.hook,
    stamp: candidate.stamp,
    beats,
    caption: `${candidate.hook} ${CAPTION_BASE}${candidate.cta}${sourceLink} Más en ${webLink}`,
    hashtags,
    sourceUrl: candidate.sourceUrl,
    sourceLabel: candidate.sourceLabel,
    durationSec,
    score,
  };
}

export function validateScript(script: ReelScript, recentSlugs: string[] = []): string[] {
  const errors: string[] = [];
  const hookWords = script.hook.split(/\s+/).filter(Boolean).length;

  if (hookWords > 10) errors.push(`El gancho tiene ${hookWords} palabras (máximo 10)`);
  if (script.beats.length < 5 || script.beats.length > 8) {
    errors.push(`El guion tiene ${script.beats.length} beats (entre 5 y 8)`);
  }
  if (script.durationSec < 15 || script.durationSec > 35) {
    errors.push(`Duración fuera de rango: ${script.durationSec} s`);
  }
  for (const [index, current] of script.beats.entries()) {
    const previous = script.beats[index - 1];
    if (previous && current.startSec !== previous.endSec) {
      errors.push(`Los tiempos del beat ${index + 1} no son consecutivos`);
    }
    if (current.onScreen.split(/\s+/).filter(Boolean).length > 12) {
      errors.push(`Texto en pantalla demasiado largo en el beat ${index + 1}`);
    }
  }
  if (!/^https:\/\//.test(script.sourceUrl)) {
    errors.push("Falta una fuente verificable con HTTPS");
  }
  if (!/[?👇]/.test(script.caption)) {
    errors.push("El caption no tiene CTA");
  }
  if (recentSlugs.some((slug) => slug.toLowerCase() === script.slug.toLowerCase())) {
    errors.push(`slug duplicado: ${script.slug}`);
  }
  return errors;
}
