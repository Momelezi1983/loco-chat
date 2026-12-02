import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { follows, posts, profiles } from "@/db/schema";
import { toggleFollow } from "@/app/discover/actions";

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const { username } = await params;
  const name = username.toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(name)) notFound();

  const [profile] = await db
    .select({
      userId: profiles.userId,
      username: profiles.username,
      displayName: profiles.displayName,
      bio: profiles.bio,
      province: profiles.province,
      city: profiles.city,
      area: profiles.area,
      discoverable: profiles.discoverable,
    })
    .from(profiles)
    .where(eq(profiles.username, name))
    .limit(1);
  if (!profile) notFound();

  const isMe = profile.userId === me;
  const [rel] = await db
    .select({ id: follows.followerId })
    .from(follows)
    .where(and(eq(follows.followerId, me), eq(follows.followeeId, profile.userId)))
    .limit(1);
  const following = !!rel;
  if (!isMe && !profile.discoverable && !following) notFound();

  const [{ followers }] = await db
    .select({ followers: sql<number>`count(*)::int` })
    .from(follows)
    .where(eq(follows.followeeId, profile.userId));
  const [{ followingCount }] = await db
    .select({ followingCount: sql<number>`count(*)::int` })
    .from(follows)
    .where(eq(follows.followerId, profile.userId));

  const recent = await db
    .select({ id: posts.id, body: posts.body, mediaUrl: posts.mediaUrl, createdAt: posts.createdAt })
    .from(posts)
    .where(and(eq(posts.userId, profile.userId), isNull(posts.deletedAt)))
    .orderBy(desc(posts.createdAt))
    .limit(30);

  const place = [profile.area, profile.city, profile.province].filter(Boolean).join(", ");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-6">
      <Link href="/" className="text-sm underline">Back to feed</Link>

      <section className="rounded border p-4">
        <h1 className="text-2xl font-bold">{profile.displayName}</h1>
        <p className="text-zinc-500">@{profile.username}</p>
        {place && <p className="mt-1 text-sm">{place}</p>}
        {profile.bio && <p className="mt-2 whitespace-pre-wrap text-sm">{profile.bio}</p>}
        <p className="mt-3 text-sm">
          <span className="font-semibold">{followers}</span> followers ·{" "}
          <span className="font-semibold">{followingCount}</span> following
        </p>
        {!isMe && (
          <form action={toggleFollow} className="mt-3">
            <input type="hidden" name="targetId" value={profile.userId} />
            <input type="hidden" name="intent" value={following ? "unfollow" : "follow"} />
            <button
              className={
                following
                  ? "rounded border px-4 py-2 text-sm font-medium"
                  : "rounded bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
              }
            >
              {following ? "Following" : "Follow"}
            </button>
          </form>
        )}
      </section>

      <h2 className="font-semibold">Posts ({recent.length})</h2>
      {recent.length === 0 && <p className="text-sm text-zinc-500">No posts yet.</p>}
      <ul className="flex flex-col gap-3">
        {recent.map((p) => (
          <li key={p.id} className="rounded border p-4">
            <Link href={`/post/${p.id}`}>
              {p.body && <p className="whitespace-pre-wrap">{p.body}</p>}
              {p.mediaUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.mediaUrl} alt="" loading="lazy" className="mt-2 max-h-96 w-full rounded object-cover" />
              )}
              <span className="mt-2 block text-xs text-zinc-500">
                {p.createdAt.toLocaleString("en-ZA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
