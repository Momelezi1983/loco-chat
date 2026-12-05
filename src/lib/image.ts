import { randomUUID } from "node:crypto";
import { del, put } from "@vercel/blob";

export function detectImage(b: Uint8Array): { type: string; ext: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { type: "image/jpeg", ext: "jpg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { type: "image/png", ext: "png" };
  if (
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
  ) return { type: "image/webp", ext: "webp" };
  return null;
}

export async function uploadImages(files: File[], prefix: string): Promise<string[]> {
  const urls: string[] = [];
  try {
    for (const file of files) {
      const kind = detectImage(new Uint8Array(await file.arrayBuffer()));
      if (!kind) throw new Error("bad type");
      const blob = await put(`${prefix}/${randomUUID()}.${kind.ext}`, file, {
        access: "public",
        contentType: kind.type,
      });
      urls.push(blob.url);
    }
    return urls;
  } catch (e) {
    if (urls.length) await del(urls).catch(() => {});
    throw e;
  }
}
