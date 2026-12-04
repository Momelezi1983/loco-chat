"use client";

import { useActionState } from "react";
import { resetPassword } from "./actions";

export default function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, null);
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-3xl font-bold">Choose a new password</h1>
      <form action={action} className="flex flex-col gap-3">
        <input type="hidden" name="token" value={token} />
        <input name="password" type="password" placeholder="New password (8+ characters)" required autoComplete="new-password" className="rounded border p-3" />
        <input name="confirm" type="password" placeholder="Confirm new password" required autoComplete="new-password" className="rounded border p-3" />
        {state && !state.ok && <p className="text-sm text-red-600">{state.message}</p>}
        <button disabled={pending} className="rounded bg-black p-3 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black">
          {pending ? "Saving..." : "Save password"}
        </button>
      </form>
    </main>
  );
}
