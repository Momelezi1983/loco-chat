"use client";

import { useActionState } from "react";
import { deleteAccount } from "./actions";

export default function DeleteForm() {
  const [error, action, pending] = useActionState(deleteAccount, null);
  return (
    <form action={action} className="flex flex-col gap-3 rounded border border-red-600 p-4">
      <h2 className="text-lg font-semibold text-red-600">Delete account</h2>
      <p className="text-sm">
        This permanently deletes your profile, posts, photos and follows. It cannot be undone.
      </p>
      <input name="password" type="password" placeholder="Password (leave empty if you use Google)" autoComplete="current-password" className="rounded border p-3" />
      <input name="confirm" placeholder="Type DELETE to confirm" required autoCapitalize="characters" className="rounded border p-3" />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={pending} className="rounded bg-red-600 p-3 font-medium text-white disabled:opacity-50">
        {pending ? "Deleting..." : "Delete my account"}
      </button>
    </form>
  );
}
