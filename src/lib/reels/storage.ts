import { copyFile, mkdir, readFile } from "node:fs/promises";

export interface SaveAssetInput {
  slug: string;
  sourcePath: string;
  extension: string;
  baseDir?: string;
  publicBaseUrl?: string;
}

function safeName(value: string): string {
  return value.replace(/[^a-z0-9-]/gi, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").toLowerCase();
}

export async function saveReelAsset({
  slug,
  sourcePath,
  extension,
  baseDir = process.env.REEL_STORAGE_DIR ?? "public/reels",
  publicBaseUrl = process.env.REEL_PUBLIC_BASE_URL ?? "/reels",
}: SaveAssetInput): Promise<{ url: string; path: string }> {
  const fileName = `${safeName(slug)}.${extension.replace(/^\./, "")}`;
  const uploadUrl = process.env.REEL_UPLOAD_URL;

  if (uploadUrl) {
    const response = await fetch(uploadUrl.replace("{filename}", fileName), {
      method: "PUT",
      headers: { "Content-Type": extension === "mp4" ? "video/mp4" : "image/jpeg" },
      body: await readFile(sourcePath),
    });
    if (!response.ok) {
      throw new Error(`No se pudo subir ${fileName}: ${response.status} ${await response.text()}`);
    }
    return {
      url: `${publicBaseUrl.replace(/\/$/, "")}/${fileName}`,
      path: "",
    };
  }

  await mkdir(baseDir, { recursive: true });
  const destination = `${baseDir.replace(/\/+$/, "")}/${fileName}`;
  await copyFile(sourcePath, destination);
  return {
    url: `${publicBaseUrl.replace(/\/$/, "")}/${fileName}`,
    path: destination,
  };
}

export function saveReelVideo(input: Omit<SaveAssetInput, "extension">): Promise<{ url: string; path: string }> {
  return saveReelAsset({ ...input, extension: "mp4" });
}

export function saveReelCover(input: Omit<SaveAssetInput, "extension">): Promise<{ url: string; path: string }> {
  return saveReelAsset({ ...input, extension: "jpg" });
}
