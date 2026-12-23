import type { ReelMetrics } from "./types";

export interface InstagramConfig {
  accessToken: string;
  userId: string;
  apiVersion: string;
}

export function getInstagramConfig(): InstagramConfig {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  const userId = process.env.INSTAGRAM_USER_ID?.trim();

  if (!accessToken || !userId) {
    throw new Error(
      "Faltan INSTAGRAM_ACCESS_TOKEN o INSTAGRAM_USER_ID. Conecta una cuenta Business/Creator vinculada a Facebook antes de publicar."
    );
  }

  return {
    accessToken,
    userId,
    apiVersion: process.env.INSTAGRAM_API_VERSION?.trim() || "v24.0",
  };
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function firstNumber(value: unknown): number {
  if (typeof value === "number") return value;
  const values = asRecord(value).values;
  if (Array.isArray(values)) {
    const first = asRecord(values[0]);
    if (typeof first.value === "number") return first.value;
  }
  return 0;
}

export function parsePublishingLimit(payload: unknown): { config: number; quotaUsage: number } {
  const root = asRecord(payload);
  const data = Array.isArray(root.data) ? root.data : [];
  const entry = asRecord(data[0] ?? payload);

  return {
    config: Number(entry.config ?? 0),
    quotaUsage: Number(entry.quota_usage ?? 0),
  };
}

export function parseMediaMetrics(payload: unknown): ReelMetrics {
  const root = asRecord(payload);
  const raw = Array.isArray(root.data) ? asRecord(root.data[0]) : asRecord(root.data);

  return {
    saved: firstNumber(raw.saved),
    shares: firstNumber(raw.shares),
    reach: firstNumber(raw.reach),
    videoViews: firstNumber(raw.video_views ?? raw.video_views_count),
  };
}

async function graphRequest<T>(
  config: InstagramConfig,
  path: string,
  init: { method?: "GET" | "POST"; params?: Record<string, string> } = {}
): Promise<T> {
  const url = new URL(`https://graph.facebook.com/${config.apiVersion}/${path}`);
  url.searchParams.set("access_token", config.accessToken);
  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(init.params ?? {})) {
    if (init.method === "POST") body.set(key, value);
    else url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    method: init.method ?? "GET",
    headers:
      init.method === "POST"
        ? { "Content-Type": "application/x-www-form-urlencoded" }
        : undefined,
    body: init.method === "POST" ? body : undefined,
  });
  const text = await response.text();
  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    payload = { error: { message: text } };
  }

  if (!response.ok || asRecord(payload).error) {
    const message = asRecord(asRecord(payload).error).message ?? `HTTP ${response.status}`;
    throw new Error(`Instagram Graph API: ${message}`);
  }
  return payload as T;
}

export async function getPublishingLimit(): Promise<{ config: number; quotaUsage: number }> {
  const config = getInstagramConfig();
  const payload = await graphRequest<unknown>(config, `${config.userId}/content_publishing_limit`, {
    params: { fields: "config,quota_usage" },
  });
  return parsePublishingLimit(payload);
}

export async function publishReel({
  videoUrl,
  caption,
}: {
  videoUrl: string;
  caption: string;
}): Promise<string> {
  const config = getInstagramConfig();
  const limit = await getPublishingLimit();
  if (limit.quotaUsage >= limit.config) {
    throw new Error(`Cupo de publicación agotado (${limit.quotaUsage}/${limit.config})`);
  }

  const container = await graphRequest<{ id: string }>(config, `${config.userId}/media`, {
    method: "POST",
    params: {
      media_type: "REELS",
      video_url: videoUrl,
      caption,
      share_to_feed: "true",
    },
  });

  const maxAttempts = Number(process.env.REEL_PUBLISH_MAX_ATTEMPTS ?? 15);
  const intervalMs = Number(process.env.REEL_PUBLISH_INTERVAL_MS ?? 4000);
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const status = await graphRequest<{ status_code?: string; status?: string }>(config, container.id, {
      params: { fields: "status_code,status" },
    });
    if (status.status_code === "FINISHED") break;
    if (status.status_code === "ERROR" || status.status === "ERROR") {
      throw new Error(`Instagram no pudo procesar el vídeo: ${status.status ?? "ERROR"}`);
    }
    if (attempt === maxAttempts - 1) {
      throw new Error("Instagram tardó demasiado en procesar el vídeo");
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  const published = await graphRequest<{ id: string }>(config, `${config.userId}/media_publish`, {
    method: "POST",
    params: { creation_id: container.id },
  });
  return published.id;
}

export async function getMediaMetrics(mediaId: string): Promise<ReelMetrics> {
  const config = getInstagramConfig();
  const payload = await graphRequest<unknown>(config, `${mediaId}/insights`, {
    params: { metric: "saved,shares,reach,video_views" },
  });
  return parseMediaMetrics(payload);
}
