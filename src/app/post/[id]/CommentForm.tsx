"use client";

import { useActionState, useRef } from "react";
import { addComment } from "./actions";

export default function CommentForm({ postId }: { postId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [error, action, pending] = useActionState(
    async (prev: string | null, formData: FormData) => {
      const result = await addComment(prev, formData);
      if (!result) formRef.current?.reset();
      return result;
    },
    null,
  );

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-2">
      <input type="hidden" name="postId" value={postId} />
      <textarea name="body" required maxLength={300} rows={2} placeholder="Write a comment..." className="rounded border p-3" />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={pending} className="self-end rounded bg-black px-5 py-2 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black">
        {pending ? "Posting..." : "Comment"}
      </button>
    </form>
  );
}
