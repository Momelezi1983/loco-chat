"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { follows, profiles } from "@/db/schema";
import { notify } from "@/lib/notify";

const schema = z.object({
  targetId: z.string().uuid(),
  intent: z.enum(["follow", "unfollow"]),
});

export async function toggleFollow(formData: FormData): Promise<void> {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const { targetId, intent } = parsed.data;
  if (targetId === me) return;

  if (intent === "follow") {
    const [target] = await db
      .select({ id: profiles.id })
      .from(profiles)
      .where(and(eq(profiles.userId, targetId), eq(profiles.discoverable, true)))
      .limit(1);
    if (!target) return;
    await db.insert(follows).values({ followerId: me, followeeId: targetId }).onConflictDoNothing();
    await notify(targetId, me, "follow");
  } else {
    await db
      .delete(follows)
      .where(and(eq(follows.followerId, me), eq(follows.followeeId, targetId)));
  }

  revalidatePath("/discover");
  revalidatePath("/u/[username]", "page");
}
