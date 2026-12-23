import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { Prisma, ReelDraftStatus, type ReelDraft } from "../../generated/prisma/client";
import { sendReelDraftReady } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { getMediaMetrics, publishReel } from "./instagram";
import { selectIdea } from "./ideas";
import { renderReelCover, renderReelVideo } from "./render";
import { buildScript, validateScript } from "./script";
import { saveReelCover, saveReelVideo } from "./storage";
import type { ReelMetrics, ReelScript } from "./types";

const CACHE_DIR = join(process.cwd(), ".cache", "reels");

function asJson<T>(value: unknown): T | null {
  if (!value) return null;
  try {
    return JSON.parse(JSON.stringify(value)) as T;
  } catch {
    return null;
  }
}

function readMetrics(value: unknown): ReelMetrics | null {
  const metrics = value as Partial<ReelMetrics> | null;
  if (!metrics || typeof metrics.reach !== "number") return null;
  return {
    saved: metrics.saved ?? 0,
    shares: metrics.shares ?? 0,
    reach: metrics.reach,
    videoViews: metrics.videoViews ?? 0,
  };
}

async function loadContext(now: Date) {
  const [races, recent, scored] = await Promise.all([
    prisma.race.findMany({
      where: { pendingReview: false, date: { gte: now } },
      orderBy: { date: "asc" },
      take: 8,
      select: {
        name: true,
        slug: true,
        date: true,
        province: true,
        distanceKm: true,
        type: true,
        url: true,
      },
    }),
    prisma.reelDraft.findMany({
      where: { createdAt: { gte: new Date(now.getTime() - 30 * 86_400_000) } },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { slug: true, hook: true, metricsJson: true },
    }),
    Promise.resolve([]),
  ]);

  const metricsByHook: Record<string, number> = {};
  for (const draft of recent) {
    const metrics = readMetrics(draft.metricsJson);
    if (metrics) metricsByHook[draft.hook] = metrics.reach;
  }

  return {
    now,
    races,
    recentSlugs: recent.map((draft) => draft.slug),
    excludeSlugs: recent.map((draft) => draft.slug),
    metricsByHook,
    scored,
  };
}

async function renderAndStore(script: ReelScript, excludeSlugs: string[]) {
  const errors = validateScript(script, excludeSlugs);
  if (errors.length > 0) throw new Error(`Guion no válido: ${errors.join("; ")}`);

  await mkdir(CACHE_DIR, { recursive: true });
  const suffix = randomUUID().slice(0, 8);
  const videoPath = join(CACHE_DIR, `${script.slug}-${suffix}.mp4`);
  const coverPath = join(CACHE_DIR, `${script.slug}-${suffix}.jpg`);

  await renderReelVideo(script, videoPath);
  await renderReelCover(videoPath, coverPath);

  const [video, cover] = await Promise.all([
    saveReelVideo({ slug: `${script.slug}-${suffix}`, sourcePath: videoPath }),
    saveReelCover({ slug: `${script.slug}-${suffix}`, sourcePath: coverPath }),
  ]);

  return { videoUrl: video.url, coverUrl: cover.url };
}

async function createFailedDraft(reason: string) {
  return prisma.reelDraft.create({
    data: {
      slug: `fallo-${randomUUID()}`,
      kind: "HISTORIA",
      status: ReelDraftStatus.FALLIDO,
      title: "Borrador fallido",
      hook: "No se pudo generar el Reel",
      caption: "",
      scriptJson: {},
      storyJson: { error: reason },
      durationSec: 0,
      failureReason: reason,
    },
  });
}

export async function generateReelDraft(): Promise<{ draft: ReelDraft; created: boolean }> {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const existing = await prisma.reelDraft.findFirst({
    where: { createdAt: { gte: today }, status: { notIn: [ReelDraftStatus.FALLIDO, ReelDraftStatus.DESCARTADO] } },
    orderBy: { createdAt: "desc" },
  });
  if (existing) return { draft: existing, created: false };

  try {
    const context = await loadContext(now);
    const idea = selectIdea(context);
    if (!idea) throw new Error("No hay candidatas disponibles para el Reel de hoy");

    const script = buildScript(idea, idea.score);
    const assets = await renderAndStore(script, context.excludeSlugs);
    const story = script.beats.map((beat) => ({
      time: `${beat.startSec}-${beat.endSec}s`,
      visual: beat.visual,
      onScreen: beat.onScreen,
      narration: beat.narration,
    }));

    const draft = await prisma.reelDraft.create({
      data: {
        slug: script.slug,
        kind: script.kind,
        status: ReelDraftStatus.RENDERIZADO,
        title: script.title,
        hook: script.hook,
        sourceUrl: script.sourceUrl,
        sourceLabel: script.sourceLabel,
        scriptJson: asJson(script) ?? {},
        storyJson: asJson(story) ?? {},
        caption: script.caption,
        coverUrl: assets.coverUrl,
        videoUrl: assets.videoUrl,
        durationSec: script.durationSec,
        score: script.score,
      },
    });

    const recipient = process.env.REEL_REVIEW_EMAIL;
    if (recipient) {
      await sendReelDraftReady({
        to: recipient,
        draftId: draft.id,
        hook: draft.hook,
        sourceLabel: draft.sourceLabel,
      });
    }
    return { draft, created: true };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Error desconocido";
    console.error("[reels] No se pudo generar el borrador:", reason);
    return { draft: await createFailedDraft(reason), created: true };
  }
}

export async function regenerateReelDraft(id: string) {
  const current = await prisma.reelDraft.findUnique({ where: { id } });
  if (!current) throw new Error("Borrador no encontrado");

  const context = await loadContext(new Date());
  const idea = selectIdea({
    ...context,
    excludeSlugs: [...context.excludeSlugs, current.slug],
  });
  if (!idea) throw new Error("No hay otra candidata disponible");

  const script = buildScript(idea, idea.score);
  const assets = await renderAndStore(script, [...context.excludeSlugs, current.slug]);
  const story = script.beats.map((beat) => ({
    time: `${beat.startSec}-${beat.endSec}s`,
    visual: beat.visual,
    onScreen: beat.onScreen,
    narration: beat.narration,
  }));

  return prisma.reelDraft.update({
    where: { id },
    data: {
      slug: script.slug,
      kind: script.kind,
      status: ReelDraftStatus.RENDERIZADO,
      title: script.title,
      hook: script.hook,
      sourceUrl: script.sourceUrl,
      sourceLabel: script.sourceLabel,
      scriptJson: asJson(script) ?? {},
      storyJson: asJson(story) ?? {},
      caption: script.caption,
      coverUrl: assets.coverUrl,
      videoUrl: assets.videoUrl,
      durationSec: script.durationSec,
      score: script.score,
      failureReason: null,
    },
  });
}

export async function publishReelDraft(id: string) {
  const draft = await prisma.reelDraft.findUnique({ where: { id } });
  if (!draft) throw new Error("Borrador no encontrado");
  if (draft.status === ReelDraftStatus.PUBLICADO) return draft;
  if (!draft.videoUrl) throw new Error("El borrador todavía no tiene vídeo");

  let videoUrl: URL;
  try {
    videoUrl = new URL(draft.videoUrl);
  } catch {
    throw new Error("El vídeo debe tener una URL pública absoluta. Configura REEL_PUBLIC_BASE_URL con un dominio HTTPS.");
  }
  if (videoUrl.protocol !== "https:") {
    throw new Error("Instagram exige una URL HTTPS pública para el vídeo");
  }

  const igMediaId = await publishReel({ videoUrl: videoUrl.toString(), caption: draft.caption });
  return prisma.reelDraft.update({
    where: { id },
    data: {
      status: ReelDraftStatus.PUBLICADO,
      approvedAt: new Date(),
      publishedAt: new Date(),
      igMediaId,
      failureReason: null,
    },
  });
}

export async function discardReelDraft(id: string) {
  return prisma.reelDraft.update({
    where: { id },
    data: { status: ReelDraftStatus.DESCARTADO },
  });
}

export async function collectReelMetrics() {
  const drafts = await prisma.reelDraft.findMany({
    where: {
      status: ReelDraftStatus.PUBLICADO,
      igMediaId: { not: null },
      metricsJson: { equals: Prisma.DbNull },
      publishedAt: { lte: new Date(Date.now() - 24 * 3_600_000) },
    },
    take: 20,
  });

  let updated = 0;
  for (const draft of drafts) {
    try {
      const metrics = await getMediaMetrics(draft.igMediaId!);
      await prisma.reelDraft.update({
        where: { id: draft.id },
        data: { metricsJson: asJson(metrics) ?? {} },
      });
      updated++;
    } catch (error) {
      console.error(`[reels] No se pudieron leer métricas de ${draft.id}:`, error);
    }
  }
  return { updated, total: drafts.length };
}
