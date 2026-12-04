"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { sendVerificationEmail } from "@/lib/tokens";
import { signIn } from "@/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";

const schema = z
  .object({
    email: z.string().email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(72, "Password must be 72 characters or fewer."),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: "Passwords do not match.",
    path: ["confirm"],
  });

export async function signup(_prev: string | null, formData: FormData) {
  if (!(await rateLimit(`signup:${await clientIp()}`, 5, 3600))) return "Too many sign-ups from this network. Try again later.";
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return parsed.error.issues[0].message;

  const email = parsed.data.email.toLowerCase();
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  try {
    const [created] = await db.insert(users).values({ email, passwordHash }).returning({ id: users.id });
    try { await sendVerificationEmail(created.id, email); } catch {}
  } catch (e) {
    const err = e as { code?: string; cause?: { code?: string } };
    if ((err.cause?.code ?? err.code) === "23505") {
      return "An account with this email already exists.";
    }
    return "Something went wrong. Please try again.";
  }

  await signIn("credentials", {
    email,
    password: parsed.data.password,
    redirectTo: "/profile/create",
  });
  return null;
}
