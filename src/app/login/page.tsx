"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login } from "./actions";
import GoogleButton from "../GoogleButton";

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-3xl font-bold">Log in</h1>
      <form action={action} className="flex flex-col gap-3">
        <input name="email" type="email" placeholder="Email" required autoComplete="email" className="rounded border p-3" />
        <input name="password" type="password" placeholder="Password" required autoComplete="current-password" className="rounded border p-3" />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={pending} className="rounded bg-black p-3 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black">
          {pending ? "Logging in..." : "Log in"}
        </button>
      </form>
      <GoogleButton />
      <p className="text-sm"><Link href="/forgot-password" className="underline">Forgot password?</Link></p>
      <p className="text-sm">New here? <Link href="/signup" className="underline">Create an account</Link></p>
    </main>
  );
}
