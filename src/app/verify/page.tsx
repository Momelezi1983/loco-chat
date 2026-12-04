import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { consumeToken } from "@/lib/tokens";

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  let ok = false;
  if (token && token.length < 100) {
    const userId = await consumeToken(token, "verify");
    if (userId) {
      await db.update(users).set({ emailVerified: new Date() }).where(eq(users.id, userId));
      ok = true;
    }
  }
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-bold">{ok ? "Email verified" : "Link not valid"}</h1>
      <p>{ok ? "Thanks, your email is confirmed." : "This link is invalid or has expired. Log in and request a new one."}</p>
      <Link href="/" className="underline">Go to Loco Chat</Link>
    </main>
  );
}
