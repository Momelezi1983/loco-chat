"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { comments, posts } from "@/db/schema";
import { rateLimit } from "@/lib/rate-limit";
import { notify } from "@/lib/notify";

const schema = z.object({
  postId: z.string().uuid(),
  body: z.string().trim().min(1, "Write something first.").max(300, "Comments can be up to 300 characters."),
});

export async function addComment(_prev: string | null, formData: FormData): Promise<string | null> {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  if (!(await rateLimit(`comment:${me}`, 10, 60))) return "You are commenting too fast. Wait a moment.";

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return parsed.error.issues[0].message;

  const [post] = await db
    .select({ id: posts.id, userId: posts.userId })
    .from(posts)
    .where(and(eq(posts.id, parsed.data.postId), isNull(posts.deletedAt)))
    .limit(1);
  if (!post) return "This post no longer exists.";

  await db.insert(comments).values({ postId: post.id, userId: me, body: parsed.data.body });
  await notify(post.userId, me, "comment", post.id);
  revalidatePath(`/post/${post.id}`);
  revalidatePath("/");
  return null;
}

export async function deleteComment(formData: FormData): Promise<void> {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const id = z.string().uuid().safeParse(formData.get("commentId"));
  if (!id.success) return;

  const [row] = await db
    .select({ commentUser: comments.userId, postUser: posts.userId, postId: comments.postId })
    .from(comments)
    .innerJoin(posts, eq(posts.id, comments.postId))
    .where(and(eq(comments.id, id.data), isNull(comments.deletedAt)))
    .limit(1);
  if (!row || (row.commentUser !== me && row.postUser !== me)) return;

  await db.update(comments).set({ deletedAt: new Date() }).where(eq(comments.id, id.data));
  revalidatePath(`/post/${row.postId}`);
  revalidatePath("/");
}
