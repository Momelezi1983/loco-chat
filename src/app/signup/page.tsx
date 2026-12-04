"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signup } from "./actions";
import GoogleButton from "../GoogleButton";

export default function SignupPage() {
  const [error, action, pending] = useActionState(signup, null);
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-3xl font-bold">Join Loco Chat</h1>
      <form action={action} className="flex flex-col gap-3">
        <input name="email" type="email" placeholder="Email" required autoComplete="email" className="rounded border p-3" />
        <input name="password" type="password" placeholder="Password (8+ characters)" required autoComplete="new-password" className="rounded border p-3" />
        <input name="confirm" type="password" placeholder="Confirm password" required autoComplete="new-password" className="rounded border p-3" />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={pending} className="rounded bg-black p-3 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black">
          {pending ? "Creating account..." : "Create account"}
        </button>
      </form>
      <GoogleButton />
      <p className="text-sm">Already have an account? <Link href="/login" className="underline">Log in</Link></p>
    </main>
  );
}
