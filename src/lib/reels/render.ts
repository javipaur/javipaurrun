import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { ReelScript } from "./types";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/á/g, "&aacute;")
    .replace(/é/g, "&eacute;")
    .replace(/í/g, "&iacute;")
    .replace(/ó/g, "&oacute;")
    .replace(/ú/g, "&uacute;")
    .replace(/ñ/g, "&ntilde;");
}

export function buildCompositionHtml(script: ReelScript): string {
  const clips = script.beats
    .map((item, index) => {
      const duration = item.endSec - item.startSec;
      return `      <section class="clip clip-${index % 3}" data-start="${item.startSec}" data-duration="${duration}" data-track-index="${index}">
        <p class="kicker">${escapeHtml(script.stamp ?? (script.kind === "MITO" ? "MITO" : "RUNHUB"))}</p>
        <p class="main">${escapeHtml(item.onScreen)}</p>
        <p class="narration">${escapeHtml(item.narration)}</p>
      </section>`;
    })
    .join("\n");

  const positions = script.beats
    .map((item, index) => `  tl.fromTo(".clip-${index % 3}", { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, ${item.startSec});`)
    .join("\n");

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="./gsap.min.js"></script>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1080px; height: 1920px; overflow: hidden; background: #0b0d12; }
  #root { position: relative; width: 1080px; height: 1920px; font-family: Inter, Arial, sans-serif; color: #fff; }
  .clip { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; gap: 42px; padding: 110px 90px; opacity: 0; }
  .clip-0 { background: #0b0d12; }
  .clip-1 { background: #16233b; }
  .clip-2 { background: #241a0e; }
  .kicker { font-size: 34px; font-weight: 700; letter-spacing: 0.08em; color: #ffb020; text-transform: uppercase; }
  .main { font-size: ${script.kind === "HISTORIA" ? 92 : 76}px; line-height: 1.08; font-weight: 800; letter-spacing: -0.035em; }
  .narration { position: absolute; bottom: 120px; left: 90px; right: 90px; font-size: 34px; line-height: 1.35; color: #d8dee9; }
  .clip:last-child .main { color: #ffb020; }
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${script.durationSec}" data-width="1080" data-height="1920">
${clips}
</div>
<script>
  var tl = gsap.timeline({ paused: true });
${positions}
  window.__timelines = { main: tl };
  tl.seek(0);
</script>
</body>
</html>
`;
}

function runCommand(command: string, args: string[], cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
    let stderr = "";
    child.stdout.on("data", () => undefined);
    child.stderr.on("data", (chunk: Buffer) => {
      stderr = (stderr + chunk.toString()).slice(-8000);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Comando ${command} falló (${code}). ${stderr}`));
    });
  });
}

function ffmpegPath(): string {
  const configured = process.env.RUNHUB_FFMPEG_PATH;
  if (configured) return configured;
  return resolveFromNodeModules(process.platform === "win32" ? "ffmpeg-static/ffmpeg.exe" : "ffmpeg-static/ffmpeg");
}

function ffprobePath(): string {
  const configured = process.env.RUNHUB_FFPROBE_PATH;
  if (configured) return configured;
  const target =
    process.platform === "win32"
      ? "ffprobe-static/bin/win32/x64/ffprobe.exe"
      : process.platform === "darwin"
        ? "ffprobe-static/bin/darwin/x64/ffprobe"
        : "ffprobe-static/bin/linux/x64/ffprobe";
  return resolveFromNodeModules(target);
}

// Turbopack reescribe `require.resolve("literal")` a un id numérico del bundle,
// así que los assets del render se localizan en disco en tiempo de ejecución.
function resolveFromNodeModules(relativePath: string): string {
  const candidate = join(process.cwd(), "node_modules", relativePath);
  if (!existsSync(candidate)) {
    throw new Error(`No se encontró node_modules/${relativePath}. Revisa las dependencias del render de Reels.`);
  }
  return candidate;
}

function hyperframesEntry(): string {
  return resolveFromNodeModules("hyperframes/bin/hyperframes.mjs");
}

export async function renderReelVideo(script: ReelScript, outputPath: string): Promise<string> {
  const projectDir = await mkdtemp(join(tmpdir(), "runhub-reel-render-"));
  const previousFfmpeg = process.env.HYPERFRAMES_FFMPEG_PATH;
  const previousFfprobe = process.env.HYPERFRAMES_FFPROBE_PATH;

  try {
    await writeFile(join(projectDir, "index.html"), buildCompositionHtml(script), "utf8");
    await copyFile(resolveFromNodeModules("gsap/dist/gsap.min.js"), join(projectDir, "gsap.min.js"));
    await mkdir(dirname(outputPath), { recursive: true });

    process.env.HYPERFRAMES_FFMPEG_PATH = ffmpegPath();
    process.env.HYPERFRAMES_FFPROBE_PATH = ffprobePath();

    await runCommand(process.execPath, [hyperframesEntry(), "render", "--output", outputPath], projectDir);
    return outputPath;
  } finally {
    if (previousFfmpeg === undefined) delete process.env.HYPERFRAMES_FFMPEG_PATH;
    else process.env.HYPERFRAMES_FFMPEG_PATH = previousFfmpeg;
    if (previousFfprobe === undefined) delete process.env.HYPERFRAMES_FFPROBE_PATH;
    else process.env.HYPERFRAMES_FFPROBE_PATH = previousFfprobe;
    // En Windows el navegador de HyperFrames puede mantener el directorio
    // abierto unos instantes. No queremos que eso invalide un vídeo ya listo.
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        await rm(projectDir, { recursive: true, force: true });
        break;
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    }
  }
}

export async function renderReelCover(videoPath: string, outputPath: string): Promise<string> {
  await mkdir(dirname(outputPath), { recursive: true });
  await runCommand(ffmpegPath(), ["-y", "-i", videoPath, "-frames:v", "1", "-q:v", "2", outputPath], dirname(videoPath));
  return outputPath;
}
