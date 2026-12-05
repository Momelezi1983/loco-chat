"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { del, list } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { auth, signOut } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { rateLimit } from "@/lib/rate-limit";

export async function deleteAccount(_prev: string | null, formData: FormData): Promise<string | null> {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  if (!(await rateLimit(`delete:${me}`, 5, 3600))) return "Too many attempts. Try again later.";
  if (formData.get("confirm") !== "DELETE") return "Type DELETE to confirm.";

  const password = String(formData.get("password") ?? "");
  const [user] = await db.select().from(users).where(eq(users.id, me)).limit(1);
  if (!user) redirect("/login");
  if (user.passwordHash && !(await bcrypt.compare(password, user.passwordHash))) {
    return "Incorrect password.";
  }

  try {
    for (const prefix of [`posts/${me}/`, `stores/${me}/`]) {
    let cursor: string | undefined;
    do {
      const page = await list({ prefix, cursor });
      if (page.blobs.length) await del(page.blobs.map((b) => b.url));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    }
  } catch {
    return "Could not remove your uploaded files. Please try again.";
  }

  await db.delete(users).where(eq(users.id, me));
  await signOut({ redirectTo: "/login" });
  return null;
}
