import { db } from "@/db";
import { notifications } from "@/db/schema";

export async function notify(
  userId: string,
  actorId: string,
  type: "follow" | "like" | "comment",
  postId?: string,
) {
  if (userId === actorId) return;
  await db
    .insert(notifications)
    .values({ userId, actorId, type, postId: postId ?? null })
    .onConflictDoNothing();
}
