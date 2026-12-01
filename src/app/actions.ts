"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { posts } from "@/db/schema";

const postSchema = z.object({
  body: z.string().trim().min(1).max(500),
});

export async function createPost(formData: FormData): Promise<void> {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const parsed = postSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  await db.insert(posts).values({ userId: me, body: parsed.data.body });
  revalidatePath("/");
}

export async function deletePost(formData: FormData): Promise<void> {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const id = z.string().uuid().safeParse(formData.get("postId"));
  if (!id.success) return;

  await db
    .update(posts)
    .set({ deletedAt: new Date() })
    .where(and(eq(posts.id, id.data), eq(posts.userId, me), isNull(posts.deletedAt)));
  revalidatePath("/");
}
