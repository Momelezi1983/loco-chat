"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { put } from "@vercel/blob";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { posts } from "@/db/schema";

const MAX_BYTES = 4 * 1024 * 1024;

function detectImage(b: Uint8Array): { type: string; ext: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { type: "image/jpeg", ext: "jpg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { type: "image/png", ext: "png" };
  if (
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
  ) return { type: "image/webp", ext: "webp" };
  return null;
}

export async function createPost(_prev: string | null, formData: FormData): Promise<string | null> {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const body = z.string().trim().max(500).safeParse(formData.get("body") ?? "");
  if (!body.success) return "Posts can be up to 500 characters.";

  const file = formData.get("image");
  let mediaUrl: string | null = null;
  let mediaType: string | null = null;

  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_BYTES) return "Image is too large. The limit is 4 MB.";
    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind = detectImage(bytes);
    if (!kind) return "Only JPG, PNG or WebP images are allowed.";
    try {
      const blob = await put(`posts/${me}/${randomUUID()}.${kind.ext}`, file, {
        access: "public",
        contentType: kind.type,
      });
      mediaUrl = blob.url;
      mediaType = "image";
    } catch {
      return "Image upload failed. Please try again.";
    }
  }

  if (!body.data && !mediaUrl) return "Write something or add a photo.";

  await db.insert(posts).values({
    userId: me,
    body: body.data || null,
    mediaUrl,
    mediaType,
  });
  revalidatePath("/");
  return null;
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
