import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { notifications, profiles } from "@/db/schema";
import { markAllRead } from "./actions";

const TEXT: Record<string, string> = {
  follow: "started following you",
  like: "liked your post",
  comment: "commented on your post",
};

export default async function NotificationsPage() {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const items = await db
    .select({
      id: notifications.id,
      type: notifications.type,
      postId: notifications.postId,
      createdAt: notifications.createdAt,
      readAt: notifications.readAt,
      displayName: profiles.displayName,
      username: profiles.username,
    })
    .from(notifications)
    .innerJoin(profiles, eq(profiles.userId, notifications.actorId))
    .where(eq(notifications.userId, me))
    .orderBy(desc(notifications.createdAt))
    .limit(50);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Notifications</h1>
        <Link href="/" className="text-sm underline">Home</Link>
      </div>

      {items.some((i) => !i.readAt) && (
        <form action={markAllRead}>
          <button className="text-sm underline">Mark all as read</button>
        </form>
      )}

      {items.length === 0 && <p className="rounded border p-4 text-sm">Nothing yet. Likes, comments and new followers will show up here.</p>}

      <ul className="flex flex-col gap-2">
        {items.map((n) => (
          <li key={n.id} className={`rounded border p-3 text-sm ${n.readAt ? "" : "border-black dark:border-white"}`}>
            <Link href={n.postId ? `/post/${n.postId}` : `/u/${n.username}`}>
              <span className="font-semibold">{n.displayName}</span> <span className="text-zinc-500">@{n.username}</span>{" "}
              {TEXT[n.type] ?? "interacted with you"}
              <span className="mt-1 block text-xs text-zinc-500">
                {n.createdAt.toLocaleString("en-ZA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
