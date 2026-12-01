"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { PROVINCES } from "@/lib/provinces";

const schema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, "Username must be 3-20 characters: letters, numbers or underscores."),
  displayName: z.string().trim().min(1, "Enter your name.").max(50, "Name is too long."),
  bio: z.string().trim().max(160, "Bio must be 160 characters or fewer."),
  province: z.string().refine((v) => PROVINCES.includes(v), "Choose your province."),
  city: z.string().trim().min(2, "Enter your city.").max(60, "City name is too long."),
  area: z.string().trim().max(60, "Area name is too long."),
});

export async function createProfile(_prev: string | null, formData: FormData): Promise<string | null> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return parsed.error.issues[0].message;
  const d = parsed.data;

  try {
    await db.insert(profiles).values({
      userId: session.user.id,
      username: d.username,
      displayName: d.displayName,
      bio: d.bio || null,
      country: "South Africa",
      province: d.province,
      city: d.city,
      area: d.area || null,
    });
  } catch (e) {
    const err = e as { code?: string; cause?: { code?: string } };
    if ((err.cause?.code ?? err.code) === "23505") {
      return "That username is already taken. Try another one.";
    }
    return "Something went wrong. Please try again.";
  }

  redirect("/");
}
