import Link from "next/link";
import { redirect } from "next/navigation";
import { and, desc, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { comments, follows, notifications, postLikes, posts, profiles, users } from "@/db/schema";
import SignOutButton from "./SignOutButton";
import { deletePost, toggleLike } from "./actions";
import ComposeForm from "./ComposeForm";
import VerifyBanner from "./VerifyBanner";

export default async function Home() {
  const session = await auth();
  const me = session?.user?.id;

  if (!me) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
        <h1 className="text-4xl font-bold">Loco Chat</h1>
        <p className="max-w-sm text-zinc-600 dark:text-zinc-400">
          Your local ecosystem: people, jobs, stores and events near you.
        </p>
        <div className="flex gap-3">
          <Link href="/signup" className="rounded bg-black px-5 py-3 font-medium text-white dark:bg-white dark:text-black">Join</Link>
          <Link href="/login" className="rounded border px-5 py-3 font-medium">Log in</Link>
        </div>
      </main>
    );
  }

  const [mine] = await db.select().from(profiles).where(eq(profiles.userId, me)).limit(1);
  if (!mine) redirect("/profile/create");

  const [account] = await db
    .select({ verified: users.emailVerified })
    .from(users)
    .where(eq(users.id, me))
    .limit(1);

  const [{ unread }] = await db
    .select({ unread: sql<number>`count(*)::int` })
    .from(notifications)
    .where(and(eq(notifications.userId, me), isNull(notifications.readAt)));

  const followed = db.select({ id: follows.followeeId }).from(follows).where(eq(follows.followerId, me));

  const feed = await db
    .select({
      id: posts.id,
      userId: posts.userId,
      body: posts.body,
      mediaUrl: posts.mediaUrl,
      commentCount: sql<number>`(select count(*)::int from ${comments} where ${comments.postId} = ${posts.id} and ${comments.deletedAt} is null)`,
      likeCount: sql<number>`(select count(*)::int from ${postLikes} where ${postLikes.postId} = ${posts.id})`,
      likedByMe: sql<boolean>`exists(select 1 from ${postLikes} where ${postLikes.postId} = ${posts.id} and ${postLikes.userId} = ${me})`,
      createdAt: posts.createdAt,
      displayName: profiles.displayName,
      username: profiles.username,
      city: profiles.city,
    })
    .from(posts)
    .innerJoin(profiles, eq(profiles.userId, posts.userId))
    .where(
      and(
        isNull(posts.deletedAt),
        or(
          eq(posts.userId, me),
          inArray(posts.userId, followed),
          and(eq(profiles.discoverable, true), eq(profiles.province, mine.province ?? "")),
        ),
      ),
    )
    .orderBy(desc(posts.createdAt))
    .limit(50);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Loco Chat</h1>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Link href={`/u/${mine.username}`} className="rounded border px-4 py-2 text-sm font-medium">Profile</Link>
          <Link href="/notifications" className="rounded border px-4 py-2 text-sm font-medium">🔔 {unread}</Link>
          <Link href="/stores" className="rounded border px-4 py-2 text-sm font-medium">Stores</Link>
          <Link href="/discover" className="rounded bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black">Discover</Link>
          <Link href="/settings" className="rounded border px-4 py-2 text-sm font-medium">Settings</Link><SignOutButton />
        </div>
      </header>

      {!account?.verified && <VerifyBanner />}

      <ComposeForm city={mine.city ?? "you"} />

      {feed.length === 0 && (
        <p className="rounded border p-4 text-sm">No posts yet. Write the first one, or follow people in Discover.</p>
      )}

      <ul className="flex flex-col gap-3">
        {feed.map((p) => (
          <li key={p.id} className="rounded border p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold"><Link href={`/u/${p.username}`}>{p.displayName} <span className="font-normal text-zinc-500">@{p.username}</span></Link></p>
                <p className="text-xs text-zinc-500">
                  {[p.city, p.createdAt.toLocaleString("en-ZA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })].filter(Boolean).join(" · ")}
                </p>
              </div>
              {p.userId === me && (
                <form action={deletePost}>
                  <input type="hidden" name="postId" value={p.id} />
                  <button className="text-xs text-red-600 underline">Delete</button>
                </form>
              )}
            </div>
            {p.body && <p className="mt-2 whitespace-pre-wrap">{p.body}</p>}
            {p.mediaUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.mediaUrl} alt="" loading="lazy" className="mt-2 max-h-96 w-full rounded object-cover" />
            )}
            <div className="mt-3 flex items-center gap-4">
            <form action={toggleLike}>
              <input type="hidden" name="postId" value={p.id} />
              <button className={p.likedByMe ? "text-sm font-medium text-red-600" : "text-sm text-zinc-500"}>
                {p.likedByMe ? "♥" : "♡"} {p.likeCount}
              </button>
            </form>
            <Link href={`/post/${p.id}`} className="text-sm text-zinc-500">💬 {p.commentCount}</Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
