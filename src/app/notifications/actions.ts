"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { notifications } from "@/db/schema";

export async function markAllRead(): Promise<void> {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, me), isNull(notifications.readAt)));
  revalidatePath("/notifications");
  revalidatePath("/");
}
