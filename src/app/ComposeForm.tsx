"use client";

import { useActionState, useRef } from "react";
import { createPost } from "./actions";

export default function ComposeForm({ city }: { city: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, action, pending] = useActionState(
    async (prev: string | null, formData: FormData) => {
      const result = await createPost(prev, formData);
      if (!result) formRef.current?.reset();
      return result;
    },
    null,
  );

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-2">
      <textarea
        name="body"
        maxLength={500}
        rows={3}
        placeholder={`What's happening around ${city}?`}
        className="rounded border p-3"
      />
      <input
        type="file"
        name="image"
        accept="image/jpeg,image/png,image/webp"
        className="text-sm"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        disabled={pending}
        className="self-end rounded bg-black px-5 py-2 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
      >
        {pending ? "Posting..." : "Post"}
      </button>
    </form>
  );
}
