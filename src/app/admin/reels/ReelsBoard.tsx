"use client";

import { useCallback, useState } from "react";

interface StoryBeat {
  time: string;
  visual: string;
  onScreen: string;
  narration: string;
}

interface ScriptView {
  hook: string;
  beats: { startSec: number; endSec: number; narration: string }[];
  hashtags: string[];
}

interface Metrics {
  saved: number;
  shares: number;
  reach: number;
  videoViews: number;
}

interface ReelDraftView {
  id: string;
  slug: string;
  status: string;
  kind: string;
  title: string;
  hook: string;
  sourceUrl: string | null;
  sourceLabel: string | null;
  scriptJson: ScriptView | null;
  storyJson: StoryBeat[] | null;
  caption: string;
  coverUrl: string | null;
  videoUrl: string | null;
  durationSec: number;
  score: number;
  failureReason: string | null;
  publishedAt: string | null;
  igMediaId: string | null;
  metricsJson: Metrics | null;
  createdAt: string;
}

const statusStyles: Record<string, string> = {
  RENDERIZADO: "bg-blue-100 text-blue-700",
  APROBADO: "bg-indigo-100 text-indigo-700",
  PUBLICADO: "bg-green-100 text-green-700",
  FALLIDO: "bg-red-100 text-red-700",
  DESCARTADO: "bg-gray-100 text-gray-600",
  IDEADO: "bg-yellow-100 text-yellow-700",
  GUION: "bg-yellow-100 text-yellow-700",
};

export default function ReelsBoard({ initialDrafts }: { initialDrafts: ReelDraftView[] }) {
  const [drafts, setDrafts] = useState(initialDrafts);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/reels");
    if (response.ok) setDrafts(await response.json());
  }, []);

  async function act(id: string, action: "publish" | "regenerate" | "discard") {
    setBusy(`${id}-${action}`);
    setMessage(null);
    try {
      const response = await fetch(`/api/reels/${id}/${action}`, { method: "POST" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "No se pudo completar la acción");
      setMessage(action === "publish" ? "Reel publicado en Instagram." : "Borrador actualizado.");
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Error inesperado");
    } finally {
      setBusy(null);
    }
  }

  async function generate() {
    setBusy("new");
    setMessage(null);
    try {
      const response = await fetch("/api/reels", { method: "POST" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "No se pudo generar el borrador");
      setMessage(payload.created ? "Borrador listo para revisar." : "Ya existe un borrador de hoy.");
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Error inesperado");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-gray-500">{drafts.length} borradores recientes</p>
        <button
          onClick={generate}
          disabled={busy === "new"}
          className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 disabled:opacity-50"
        >
          {busy === "new" ? "Generando…" : "Generar borrador"}
        </button>
      </div>

      {message && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800">
          {message}
        </div>
      )}

      {drafts.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
          Todavía no hay Reels. Pulsa «Generar borrador» o espera al cron diario.
        </div>
      )}

      {drafts.map((draft) => (
        <article key={draft.id} className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-gray-900">{draft.title}</h2>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[draft.status] ?? "bg-gray-100 text-gray-600"}`}>
                  {draft.status}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {draft.kind} · {draft.durationSec}s · score {draft.score} ·{" "}
                {new Date(draft.createdAt).toLocaleString("es-ES")}
              </p>
            </div>
            <div className="flex gap-2">
              {draft.status !== "PUBLICADO" && draft.status !== "DESCARTADO" && (
                <>
                  <button
                    onClick={() => act(draft.id, "publish")}
                    disabled={busy !== null}
                    className="rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    {busy === `${draft.id}-publish` ? "Publicando…" : "✓ Publicar"}
                  </button>
                  <button
                    onClick={() => act(draft.id, "regenerate")}
                    disabled={busy !== null}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    ↻ Regenerar
                  </button>
                  <button
                    onClick={() => act(draft.id, "discard")}
                    disabled={busy !== null}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    ✕ Descartar
                  </button>
                </>
              )}
            </div>
          </header>

          {draft.failureReason && (
            <p className="px-5 py-3 text-sm text-red-700 bg-red-50">{draft.failureReason}</p>
          )}

          <div className="grid gap-5 p-5 lg:grid-cols-[320px_1fr]">
            <div>
              {draft.videoUrl ? (
                <video
                  src={draft.videoUrl}
                  poster={draft.coverUrl ?? undefined}
                  controls
                  playsInline
                  className="w-full rounded-lg bg-black"
                />
              ) : (
                <div className="flex aspect-[9/16] items-center justify-center rounded-lg bg-gray-100 text-sm text-gray-400">
                  Sin vídeo
                </div>
              )}
              {draft.metricsJson && (
                <dl className="mt-3 grid grid-cols-2 gap-2 text-center text-xs">
                  {[
                    ["Alcance", draft.metricsJson.reach],
                    ["Guardados", draft.metricsJson.saved],
                    ["Compartidos", draft.metricsJson.shares],
                    ["Vistas", draft.metricsJson.videoViews],
                  ].map(([label, value]) => (
                    <div key={String(label)} className="rounded-lg bg-gray-50 p-2">
                      <dt className="text-gray-500">{label}</dt>
                      <dd className="font-semibold text-gray-900">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <div className="space-y-5">
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500">Cómo cuenta la historia</h3>
                <ol className="mt-2 space-y-1.5 text-sm">
                  {(draft.storyJson ?? []).map((beat, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="w-16 shrink-0 font-mono text-xs text-orange-600">{beat.time}</span>
                      <span className="text-gray-700">
                        <strong>{beat.onScreen}</strong>
                        <span className="block text-xs text-gray-500">{beat.visual} · {beat.narration}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </section>

              <section>
                <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500">Lo que crea</h3>
                <ul className="mt-2 text-sm text-gray-700">
                  <li>✓ Guion de {(draft.scriptJson?.beats ?? []).length} frases</li>
                  <li>✓ Caption + hashtags</li>
                  <li>✓ Portada y subtítulos quemados</li>
                  <li>
                    ✓ Fuente:{" "}
                    {draft.sourceUrl ? (
                      <a href={draft.sourceUrl} target="_blank" rel="noreferrer" className="text-orange-600 underline">
                        {draft.sourceLabel ?? "abrir"}
                      </a>
                    ) : (
                      <span className="text-red-600">sin fuente</span>
                    )}
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500">Caption exacto</h3>
                <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-xs text-gray-700">
                  {draft.caption}
                  {"\n"}
                  {(draft.scriptJson?.hashtags ?? []).join(" ")}
                </pre>
              </section>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
