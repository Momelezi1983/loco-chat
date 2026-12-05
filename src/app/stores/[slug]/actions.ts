"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { del } from "@vercel/blob";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { products, stores } from "@/db/schema";
import { detectImage, uploadImages } from "@/lib/image";
import { parsePriceToCents } from "@/lib/money";
import { rateLimit } from "@/lib/rate-limit";

const MAX_IMAGES = 3;
const MAX_BYTES = 2 * 1024 * 1024;

const schema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{3,60}$/),
  name: z.string().trim().min(2, "Item name must be at least 2 characters.").max(80, "Item name is too long."),
  description: z.string().trim().max(500, "Description is too long."),
  price: z.string(),
});

export async function addProduct(_prev: string | null, formData: FormData): Promise<string | null> {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return parsed.error.issues[0].message;
  const d = parsed.data;

  const priceCents = parsePriceToCents(d.price);
  if (!priceCents) return "Enter a price like 120 or 120.50.";

  const [store] = await db
    .select({ id: stores.id })
    .from(stores)
    .where(and(eq(stores.slug, d.slug), eq(stores.ownerId, me)))
    .limit(1);
  if (!store) return "Store not found.";

  if (!(await rateLimit(`product:${me}`, 30, 3600))) return "You are adding items too fast. Wait a little.";

  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > MAX_IMAGES) return "You can add up to 3 photos per item.";
  for (const f of files) {
    if (f.size > MAX_BYTES) return "Each photo must be under 2 MB.";
    if (!detectImage(new Uint8Array(await f.arrayBuffer()))) return "Only JPG, PNG or WebP photos are allowed.";
  }

  let images: string[] = [];
  try {
    images = await uploadImages(files, `stores/${me}`);
  } catch {
    return "Photo upload failed. Please try again.";
  }

  await db.insert(products).values({
    storeId: store.id,
    name: d.name,
    description: d.description || null,
    priceCents,
    images,
  });
  revalidatePath(`/stores/${d.slug}`);
  redirect(`/stores/${d.slug}`);
}

async function ownedProduct(productId: unknown) {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");
  const id = z.string().uuid().safeParse(productId);
  if (!id.success) return null;

  const [row] = await db
    .select({ id: products.id, available: products.available, images: products.images, slug: stores.slug })
    .from(products)
    .innerJoin(stores, eq(stores.id, products.storeId))
    .where(and(eq(products.id, id.data), eq(stores.ownerId, me), isNull(products.deletedAt)))
    .limit(1);
  return row ?? null;
}

export async function toggleAvailability(formData: FormData): Promise<void> {
  const row = await ownedProduct(formData.get("productId"));
  if (!row) return;
  await db.update(products).set({ available: !row.available, updatedAt: new Date() }).where(eq(products.id, row.id));
  revalidatePath(`/stores/${row.slug}`);
}

export async function deleteProduct(formData: FormData): Promise<void> {
  const row = await ownedProduct(formData.get("productId"));
  if (!row) return;
  await db.update(products).set({ deletedAt: new Date(), images: [] }).where(eq(products.id, row.id));
  if (row.images.length) await del(row.images).catch(() => {});
  revalidatePath(`/stores/${row.slug}`);
}
