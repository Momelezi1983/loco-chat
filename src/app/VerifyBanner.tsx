"use client";

import { useActionState } from "react";
import { resendVerification } from "./verify/actions";

export default function VerifyBanner() {
  const [msg, action, pending] = useActionState(resendVerification, null);
  return (
    <div className="rounded border border-amber-500 p-3 text-sm">
      <p>Please verify your email address. We sent you a link.</p>
      <form action={action} className="mt-2">
        <button disabled={pending} className="underline disabled:opacity-50">
          {pending ? "Sending..." : "Resend email"}
        </button>
      </form>
      {msg && <p className="mt-1">{msg}</p>}
    </div>
  );
}
