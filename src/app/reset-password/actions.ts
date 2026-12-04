"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { consumeToken } from "@/lib/tokens";
import type { FormState } from "../forgot-password/actions";

const schema = z
  .object({
    token: z.string().max(100),
    password: z.string().min(8, "Password must be at least 8 characters.").max(72, "Password must be 72 characters or fewer."),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: "Passwords do not match.", path: ["confirm"] });

export async function resetPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await rateLimit(`resetpw:${await clientIp()}`, 10, 3600))) {
    return { ok: false, message: "Too many attempts. Try again later." };
  }
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  const userId = await consumeToken(parsed.data.token, "reset");
  if (!userId) return { ok: false, message: "This link is invalid or has expired. Request a new one." };

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await db
    .update(users)
    .set({ passwordHash, emailVerified: sql`coalesce(${users.emailVerified}, now())` })
    .where(eq(users.id, userId));

  redirect("/login");
}
