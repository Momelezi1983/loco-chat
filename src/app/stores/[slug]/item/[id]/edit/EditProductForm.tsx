"use client";

/* eslint-disable @next/next/no-img-element */
import { useActionState } from "react";
import { updateProduct } from "../../../actions";
import { shrinkImage } from "@/lib/shrink-image";

type Props = {
  slug: string;
  product: { id: string; name: string; description: string; price: string; available: boolean; images: string[] };
};

const input = "rounded border p-3";

export default function EditProductForm({ slug, product }: Props) {
  const [error, action, pending] = useActionState(
    async (prev: string | null, formData: FormData) => {
      const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
      formData.delete("images");
      for (const f of files.slice(0, 3)) formData.append("images", await shrinkImage(f));
      return updateProduct(prev, formData);
    },
    null,
  );

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="productId" value={product.id} />
      <input name="name" defaultValue={product.name} placeholder="Item name" required maxLength={80} className={input} />
      <input name="price" defaultValue={product.price} inputMode="decimal" placeholder="Price in rand" required maxLength={12} className={input} />
      <textarea name="description" defaultValue={product.description} placeholder="Details (optional)" maxLength={500} rows={4} className={input} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="available" defaultChecked={product.available} /> Available
      </label>

      {product.images.length > 0 && (
        <div>
          <p className="text-sm">Current photos. Tick one to remove it.</p>
          <div className="mt-2 flex gap-3">
            {product.images.map((src) => (
              <label key={src} className="flex flex-col items-center gap-1 text-xs">
                <img src={src} alt="" className="h-24 w-24 rounded object-cover" />
                <span><input type="checkbox" name="remove" value={src} /> Remove</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <label className="text-sm">
        Add photos (3 in total)
        <input type="file" name="images" accept="image/jpeg,image/png,image/webp" multiple className="mt-1 block text-sm" />
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={pending} className="rounded bg-black p-3 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black">
        {pending ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
