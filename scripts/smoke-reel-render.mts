import { stat, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { selectIdea } from "../src/lib/reels/ideas";
import { buildScript } from "../src/lib/reels/script";
import { renderReelCover, renderReelVideo } from "../src/lib/reels/render";

const idea = selectIdea({ now: new Date(), races: [], recentSlugs: [] });
if (!idea) throw new Error("No se generó ninguna idea para el smoke test");

const script = buildScript(idea, idea.score);
const dir = await mkdtemp(join(tmpdir(), "runhub-reel-smoke-"));
const videoPath = join(dir, "smoke.mp4");
const coverPath = join(dir, "smoke.jpg");

console.log(`Renderizando ${script.slug} (${script.durationSec}s)...`);
await renderReelVideo(script, videoPath);
await renderReelCover(videoPath, coverPath);

const [video, cover] = await Promise.all([stat(videoPath), stat(coverPath)]);
if (video.size < 1000) throw new Error(`MP4 sospechosamente pequeño: ${video.size} bytes`);
if (cover.size < 1000) throw new Error(`Portada sospechosamente pequeña: ${cover.size} bytes`);

console.log(`OK - vídeo ${video.size} bytes y portada ${cover.size} bytes en ${dir}`);
