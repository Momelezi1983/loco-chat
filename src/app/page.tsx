import Link from "next/link";
import { auth } from "@/auth";

export default async function Home() {
  const session = await auth();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-4xl font-bold">Loco Chat</h1>
      <p className="max-w-sm text-zinc-600 dark:text-zinc-400">
        Your local ecosystem: people, jobs, stores and events near you.
      </p>
      {session?.user ? (
        <p className="font-medium">Logged in as {session.user.email}</p>
      ) : (
        <div className="flex gap-3">
          <Link href="/signup" className="rounded bg-black px-5 py-3 font-medium text-white dark:bg-white dark:text-black">Join</Link>
          <Link href="/login" className="rounded border px-5 py-3 font-medium">Log in</Link>
        </div>
      )}
    </main>
  );
}
