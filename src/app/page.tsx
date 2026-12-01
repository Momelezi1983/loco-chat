import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import SignOutButton from "./SignOutButton";
import { db } from "@/db";
import { profiles } from "@/db/schema";

export default async function Home() {
  const session = await auth();
  let name: string | null = null;

  if (session?.user?.id) {
    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, session.user.id))
      .limit(1);
    if (!profile) redirect("/profile/create");
    name = profile.displayName;
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-4xl font-bold">Loco Chat</h1>
      <p className="max-w-sm text-zinc-600 dark:text-zinc-400">
        Your local ecosystem: people, jobs, stores and events near you.
      </p>
      {name ? (
        <><p className="font-medium">Welcome, {name}</p><Link href="/discover" className="rounded bg-black px-5 py-3 font-medium text-white dark:bg-white dark:text-black">Discover people</Link><SignOutButton /></>
      ) : (
        <div className="flex gap-3">
          <Link href="/signup" className="rounded bg-black px-5 py-3 font-medium text-white dark:bg-white dark:text-black">Join</Link>
          <Link href="/login" className="rounded border px-5 py-3 font-medium">Log in</Link>
        </div>
      )}
    </main>
  );
}
