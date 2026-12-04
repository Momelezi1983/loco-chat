"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { rateLimit } from "@/lib/rate-limit";
import { sendVerificationEmail } from "@/lib/tokens";

export async function resendVerification(_prev: string | null): Promise<string | null> {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  if (!(await rateLimit(`verify:${me}`, 3, 3600))) return "Too many requests. Try again later.";

  const [user] = await db
    .select({ email: users.email, verified: users.emailVerified })
    .from(users)
    .where(eq(users.id, me))
    .limit(1);
  if (!user || user.verified) return null;

  try {
    await sendVerificationEmail(me, user.email);
  } catch {
    return "Could not send the email. Please try again later.";
  }
  revalidatePath("/");
  return "Email sent. Check your inbox.";
}
