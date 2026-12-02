import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, asc, eq, inArray, isNull, or } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { comments, follows, posts, profiles } from "@/db/schema";
import CommentForm from "./CommentForm";
import { deleteComment } from "./actions";

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  const followed = db.select({ id: follows.followeeId }).from(follows).where(eq(follows.followerId, me));

  const [post] = await db
    .select({
      id: posts.id,
      userId: posts.userId,
      body: posts.body,
      mediaUrl: posts.mediaUrl,
      createdAt: posts.createdAt,
      displayName: profiles.displayName,
      username: profiles.username,
      city: profiles.city,
    })
    .from(posts)
    .innerJoin(profiles, eq(profiles.userId, posts.userId))
    .where(
      and(
        eq(posts.id, id),
        isNull(posts.deletedAt),
        or(eq(posts.userId, me), eq(profiles.discoverable, true), inArray(posts.userId, followed)),
      ),
    )
    .limit(1);
  if (!post) notFound();

  const thread = await db
    .select({
      id: comments.id,
      userId: comments.userId,
      body: comments.body,
      createdAt: comments.createdAt,
      displayName: profiles.displayName,
      username: profiles.username,
    })
    .from(comments)
    .innerJoin(profiles, eq(profiles.userId, comments.userId))
    .where(and(eq(comments.postId, id), isNull(comments.deletedAt)))
    .orderBy(asc(comments.createdAt))
    .limit(100);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-6">
      <Link href="/" className="text-sm underline">Back to feed</Link>

      <article className="rounded border p-4">
        <p className="font-semibold"><Link href={`/u/${post.username}`}>{post.displayName} <span className="font-normal text-zinc-500">@{post.username}</span></Link></p>
        <p className="text-xs text-zinc-500">{post.city}</p>
        {post.body && <p className="mt-2 whitespace-pre-wrap">{post.body}</p>}
        {post.mediaUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.mediaUrl} alt="" className="mt-2 max-h-96 w-full rounded object-cover" />
        )}
      </article>

      <h2 className="font-semibold">Comments ({thread.length})</h2>
      {thread.length === 0 && <p className="text-sm text-zinc-500">No comments yet. Start the conversation.</p>}
      <ul className="flex flex-col gap-3">
        {thread.map((c) => (
          <li key={c.id} className="rounded border p-3">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold"><Link href={`/u/${c.username}`}>{c.displayName} <span className="font-normal text-zinc-500">@{c.username}</span></Link></p>
              {(c.userId === me || post.userId === me) && (
                <form action={deleteComment}>
                  <input type="hidden" name="commentId" value={c.id} />
                  <button className="text-xs text-red-600 underline">Delete</button>
                </form>
              )}
            </div>
            <p className="mt-1 whitespace-pre-wrap text-sm">{c.body}</p>
          </li>
        ))}
      </ul>

      <CommentForm postId={post.id} />
    </main>
  );
}
