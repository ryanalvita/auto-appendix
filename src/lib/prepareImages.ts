import type { AppendixImage, ImageKind } from "./buildAppendix";

// Browser only. Reads the pixel size, and converts formats Word cannot embed to PNG.
// A rotated phone photo (EXIF) is re-saved upright so Word shows it the same way.

const NATIVE: Record<string, ImageKind> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/bmp": "bmp",
};

async function canvasBytes(bitmap: ImageBitmap, mime: string): Promise<Uint8Array> {
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");
  if (mime === "image/jpeg") {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, mime, 0.92));
  if (!blob) throw new Error("Could not convert image");
  return new Uint8Array(await blob.arrayBuffer());
}

export async function prepareImage(file: File): Promise<AppendixImage> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const bitmap = await createImageBitmap(file);
  try {
    const native = NATIVE[file.type];
    if (!native) {
      return { name: file.name, kind: "png", data: await canvasBytes(bitmap, "image/png"), width: bitmap.width, height: bitmap.height };
    }
    if (native === "jpg") {
      const raw = await createImageBitmap(file, { imageOrientation: "none" });
      const rotated = raw.width !== bitmap.width || raw.height !== bitmap.height;
      raw.close();
      if (rotated) {
        return { name: file.name, kind: "jpg", data: await canvasBytes(bitmap, "image/jpeg"), width: bitmap.width, height: bitmap.height };
      }
    }
    return { name: file.name, kind: native, data: bytes, width: bitmap.width, height: bitmap.height };
  } finally {
    bitmap.close();
  }
}

export async function prepareImages(files: File[]): Promise<AppendixImage[]> {
  const out: AppendixImage[] = [];
  for (const f of files) out.push(await prepareImage(f)); // one at a time keeps memory low
  return out;
}
