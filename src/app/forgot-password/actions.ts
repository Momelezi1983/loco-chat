"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { sendResetEmail } from "@/lib/tokens";

export type FormState = { ok: boolean; message: string } | null;

export async function requestReset(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await rateLimit(`reset:ip:${await clientIp()}`, 10, 3600))) {
    return { ok: false, message: "Too many requests. Try again later." };
  }
  const parsed = z.string().trim().email().safeParse(String(formData.get("email") ?? ""));
  if (!parsed.success) return { ok: false, message: "Enter a valid email address." };

  const email = parsed.data.toLowerCase();
  const done = { ok: true, message: "If an account exists for that email, a reset link is on its way." };
  if (!(await rateLimit(`reset:email:${email}`, 3, 3600))) return done;

  const [user] = await db
    .select({ id: users.id, hasPassword: users.passwordHash })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (user?.hasPassword) {
    try {
      await sendResetEmail(user.id, email);
    } catch {}
  }
  return done;
}
