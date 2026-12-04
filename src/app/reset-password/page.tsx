import Link from "next/link";
import { isTokenValid } from "@/lib/tokens";
import ResetForm from "./ResetForm";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const valid = !!token && token.length < 100 && (await isTokenValid(token, "reset"));

  if (!valid || !token) {
    return (
      <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6 text-center">
        <h1 className="text-3xl font-bold">Link not valid</h1>
        <p>This link is invalid or has expired.</p>
        <Link href="/forgot-password" className="underline">Request a new link</Link>
      </main>
    );
  }
  return <ResetForm token={token} />;
}
