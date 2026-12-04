"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestReset } from "./actions";

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState(requestReset, null);
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-3xl font-bold">Reset password</h1>
      <p className="text-sm">Enter your email and we will send you a link.</p>
      <form action={action} className="flex flex-col gap-3">
        <input name="email" type="email" placeholder="Email" required autoComplete="email" className="rounded border p-3" />
        {state && <p className={`text-sm ${state.ok ? "" : "text-red-600"}`}>{state.message}</p>}
        <button disabled={pending} className="rounded bg-black p-3 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black">
          {pending ? "Sending..." : "Send reset link"}
        </button>
      </form>
      <p className="text-sm"><Link href="/login" className="underline">Back to log in</Link></p>
    </main>
  );
}
