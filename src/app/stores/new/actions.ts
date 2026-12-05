"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { profiles, stores } from "@/db/schema";
import { PROVINCES } from "@/lib/provinces";
import { rateLimit } from "@/lib/rate-limit";
import { STORE_CATEGORIES } from "@/lib/store-config";

const schema = z.object({
  name: z.string().trim().min(3, "Store name must be at least 3 characters.").max(60, "Store name is too long."),
  description: z.string().trim().min(20, "Describe what you sell in at least 20 characters.").max(1000, "Description is too long."),
  category: z.string().refine((v) => STORE_CATEGORIES.includes(v), "Choose a category."),
  province: z.string().refine((v) => PROVINCES.includes(v), "Choose a province."),
  city: z.string().trim().min(2, "Enter your city.").max(60, "City name is too long."),
  area: z.string().trim().max(60, "Area name is too long."),
  streetAddress: z.string().trim().max(120, "Address is too long."),
  phone: z.string().trim().regex(/^(\+?[0-9][0-9 ]{7,17})?$/, "Enter a valid phone number or leave it empty."),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === "" || z.string().email().safeParse(v).success, "Enter a valid business email or leave it empty."),
  deliveryNotes: z.string().trim().max(300, "Delivery notes are too long."),
});

function slugify(name: string) {
  const base = name.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  return `${base || "store"}-${randomBytes(2).toString("hex")}`;
}

export async function createStore(_prev: string | null, formData: FormData): Promise<string | null> {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const [profile] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.userId, me)).limit(1);
  if (!profile) redirect("/profile/create");

  const [existing] = await db.select({ slug: stores.slug }).from(stores).where(eq(stores.ownerId, me)).limit(1);
  if (existing) redirect(`/stores/${existing.slug}`);

  if (!(await rateLimit(`store:${me}`, 3, 86400))) return "Too many attempts today. Try again tomorrow.";

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return parsed.error.issues[0].message;
  const d = parsed.data;

  const showAddress = formData.get("showAddress") === "on";
  const collection = formData.get("collection") === "on";
  const localDelivery = formData.get("localDelivery") === "on";
  const nationwideDelivery = formData.get("nationwideDelivery") === "on";

  if (!d.phone && !d.email) return "Add a business phone number or email so customers can reach you.";
  if (!collection && !localDelivery && !nationwideDelivery) return "Choose at least one way customers can get their items.";
  if (showAddress && !d.streetAddress) return "Add a street address, or untick Show my address publicly.";

  const slug = slugify(d.name);
  try {
    await db.insert(stores).values({
      ownerId: me,
      slug,
      name: d.name,
      description: d.description,
      category: d.category,
      province: d.province,
      city: d.city,
      area: d.area || null,
      streetAddress: d.streetAddress || null,
      showAddress,
      phone: d.phone || null,
      email: d.email || null,
      collection,
      localDelivery,
      nationwideDelivery,
      deliveryNotes: d.deliveryNotes || null,
    });
  } catch {
    return "Something went wrong. Please try again.";
  }
  redirect(`/stores/${slug}`);
}
