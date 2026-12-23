import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { selectIdea, scoreCandidate } from "../src/lib/reels/ideas";
import { buildScript, validateScript } from "../src/lib/reels/script";
import { buildCompositionHtml } from "../src/lib/reels/render";
import { saveReelVideo } from "../src/lib/reels/storage";
import { getInstagramConfig, parseMediaMetrics, parsePublishingLimit } from "../src/lib/reels/instagram";

function run(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => console.log(`OK - ${name}`))
    .catch((error) => {
      console.error(`FAIL - ${name}`);
      throw error;
    });
}

const candidate = {
  slug: "maraton-1896",
  kind: "HISTORIA" as const,
  title: "El primer maratón olímpico",
  hook: "¿Sabes quién ganó el primer maratón? 🏅",
  stamp: "📌 Atenas, 1896",
  facts: [
    "No había cinta de meta ni cronómetro fiable.",
    "Spyridon Louis, un pastor, llegó primero.",
    "Su tiempo fue 2h58:50 sobre 40 km.",
  ],
  twist: "El favorito había abandonado a mitad de carrera.",
  cta: "¿Lo sabías? Te leo en comentarios 👇",
  sourceUrl: "https://es.wikipedia.org/wiki/Marat%C3%B3n_en_los_Juegos_Ol%C3%ADmpicos_de_1896",
  sourceLabel: "Wikipedia · Maratón en Atenas 1896",
};

const now = new Date("2026-11-23T08:00:00.000Z");

await run("el scoring exige fuente verificable", () => {
  const withSource = scoreCandidate(candidate, { now, recentSlugs: [] });
  const withoutSource = scoreCandidate({ ...candidate, sourceUrl: "" }, { now, recentSlugs: [] });
  assert.ok(withSource > withoutSource, `${withSource} debe ser mayor que ${withoutSource}`);
});

await run("el scoring penaliza slugs repetidos", () => {
  const fresh = scoreCandidate(candidate, { now, recentSlugs: [] });
  const repeated = scoreCandidate(candidate, { now, recentSlugs: [candidate.slug] });
  assert.ok(fresh > repeated);
});

await run("la ideación elige una candidata con fuente", () => {
  const idea = selectIdea({ now, races: [], recentSlugs: [] });
  assert.ok(idea, "debe devolver una idea");
  assert.match(idea.sourceUrl, /^https:\/\//);
});

await run("el guion genera al menos 5 beats y dura 15-35 s", () => {
  const script = buildScript(candidate, 80);
  assert.ok(script.beats.length >= 5);
  assert.ok(script.durationSec >= 15 && script.durationSec <= 35);
});

await run("el gancho cabe en 10 palabras", () => {
  const script = buildScript(candidate, 80);
  assert.ok(script.hook.split(/\s+/).filter(Boolean).length <= 10);
  assert.deepEqual(validateScript(script, []), []);
});

await run("el guion de historia sin fuente se rechaza", () => {
  const script = buildScript({ ...candidate, sourceUrl: "" }, 80);
  const errors = validateScript(script, []);
  assert.ok(errors.some((error) => error.includes("fuente")));
});

await run("el guion con slug reciente se rechaza", () => {
  const script = buildScript(candidate, 80);
  const errors = validateScript(script, [candidate.slug]);
  assert.ok(errors.some((error) => error.includes("duplicado")));
});

await run("el HTML de la composición escapa contenido y usa 1080x1920", () => {
  const html = buildCompositionHtml(buildScript(candidate, 80));
  assert.match(html, /data-width="1080"/);
  assert.match(html, /data-height="1920"/);
  assert.match(html, /Marat&oacute;n|marat&oacute;n/);
  assert.doesNotMatch(html, /<script>[\s\S]*<\/script>[\s\S]*<script>[\s\S]*<\/script>[\s\S]*<script>[\s\S]*<\/script>[\s\S]*<script>[\s\S]*<\/script>/);
});

await run("el almacenamiento local copia el MP4 y devuelve URL pública", async () => {
  const dir = await mkdtemp(join(tmpdir(), "runhub-reel-store-"));
  const source = join(dir, "source.mp4");
  await writeFile(source, "mp4-falso");
  const result = await saveReelVideo({
    slug: "maraton-1896",
    sourcePath: source,
    baseDir: dir,
    publicBaseUrl: "/reels",
  });
  assert.equal(result.url, "/reels/maraton-1896.mp4");
  assert.equal(await readFile(join(dir, "maraton-1896.mp4"), "utf8"), "mp4-falso");
});

await run("parsea el cupo de publicación", () => {
  assert.deepEqual(parsePublishingLimit({ data: [{ config: 50, quota_usage: 3 }] }), {
    config: 50,
    quotaUsage: 3,
  });
});

await run("parsea métricas de Instagram", () => {
  const metrics = parseMediaMetrics({
    data: {
      saved: { values: [{ value: 12 }] },
      shares: { values: [{ value: 4 }] },
      reach: { values: [{ value: 300 }] },
      video_views: { values: [{ value: 450 }] },
    },
  });
  assert.deepEqual(metrics, { saved: 12, shares: 4, reach: 300, videoViews: 450 });
});

await run("la configuración de Instagram falla con mensaje accionable", () => {
  const savedToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const savedId = process.env.INSTAGRAM_USER_ID;
  delete process.env.INSTAGRAM_ACCESS_TOKEN;
  delete process.env.INSTAGRAM_USER_ID;
  try {
    assert.throws(() => getInstagramConfig(), /INSTAGRAM_ACCESS_TOKEN|INSTAGRAM_USER_ID/);
  } finally {
    if (savedToken !== undefined) process.env.INSTAGRAM_ACCESS_TOKEN = savedToken;
    if (savedId !== undefined) process.env.INSTAGRAM_USER_ID = savedId;
  }
});

console.log("\nTodas las comprobaciones de Reels han pasado.");
