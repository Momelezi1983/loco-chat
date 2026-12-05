"use client";

import { useActionState } from "react";
import { addProduct } from "../actions";

async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bmp, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.8));
    return blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

const input = "rounded border p-3";

export default function ProductForm({ slug }: { slug: string }) {
  const [error, action, pending] = useActionState(
    async (prev: string | null, formData: FormData) => {
      const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
      formData.delete("images");
      for (const f of files.slice(0, 3)) formData.append("images", await shrink(f));
      return addProduct(prev, formData);
    },
    null,
  );

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="slug" value={slug} />
      <input name="name" placeholder="Item name" required maxLength={80} className={input} />
      <input name="price" inputMode="decimal" placeholder="Price in rand, e.g. 120.50" required maxLength={12} className={input} />
      <textarea name="description" placeholder="Details: size, colour, condition, what is included (optional)" maxLength={500} rows={4} className={input} />
      <label className="text-sm">
        Photos (up to 3)
        <input type="file" name="images" accept="image/jpeg,image/png,image/webp" multiple className="mt-1 block text-sm" />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={pending} className="rounded bg-black p-3 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black">
        {pending ? "Adding..." : "Add item"}
      </button>
    </form>
  );
}
