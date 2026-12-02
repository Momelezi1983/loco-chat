import Link from "next/link";
import { redirect } from "next/navigation";
import { and, asc, eq, ne, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { follows, profiles } from "@/db/schema";
import { toggleFollow } from "./actions";

export default async function DiscoverPage() {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const [mine] = await db.select().from(profiles).where(eq(profiles.userId, me)).limit(1);
  if (!mine) redirect("/profile/create");

  const people = mine.province
    ? await db
        .select({
          userId: profiles.userId,
          username: profiles.username,
          displayName: profiles.displayName,
          bio: profiles.bio,
          city: profiles.city,
          area: profiles.area,
          following: sql<boolean>`${follows.followerId} is not null`,
          sameCity: sql<boolean>`lower(${profiles.city}) = lower(${mine.city ?? ""})`,
        })
        .from(profiles)
        .leftJoin(follows, and(eq(follows.followeeId, profiles.userId), eq(follows.followerId, me)))
        .where(and(eq(profiles.discoverable, true), ne(profiles.userId, me), eq(profiles.province, mine.province)))
        .orderBy(sql`lower(${profiles.city}) = lower(${mine.city ?? ""}) desc`, asc(profiles.displayName))
        .limit(50)
    : [];

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Discover</h1>
        <Link href="/" className="text-sm underline">Home</Link>
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        People in {mine.province}. Your city comes first.
      </p>

      {people.length === 0 && (
        <p className="rounded border p-4 text-sm">No one else is here yet. Check back soon.</p>
      )}

      <ul className="flex flex-col gap-3">
        {people.map((p) => (
          <li key={p.userId} className="flex items-start justify-between gap-3 rounded border p-4">
            <div>
              <p className="font-semibold"><Link href={`/u/${p.username}`} className="underline">{p.displayName}</Link></p>
              <p className="text-sm text-zinc-500">@{p.username}</p>
              <p className="text-sm">
                {[p.area, p.city].filter(Boolean).join(", ")}
                {p.sameCity && <span className="ml-2 rounded bg-zinc-200 px-2 py-0.5 text-xs dark:bg-zinc-800">Your city</span>}
              </p>
              {p.bio && <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{p.bio}</p>}
            </div>
            <form action={toggleFollow}>
              <input type="hidden" name="targetId" value={p.userId} />
              <input type="hidden" name="intent" value={p.following ? "unfollow" : "follow"} />
              <button
                className={
                  p.following
                    ? "rounded border px-4 py-2 text-sm font-medium"
                    : "rounded bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
                }
              >
                {p.following ? "Following" : "Follow"}
              </button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
