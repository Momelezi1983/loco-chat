"use client";

import { useActionState, useState } from "react";
import { createProfile } from "./actions";
import { PROVINCES } from "@/lib/provinces";

const input = "rounded border p-3";

export default function ProfileForm() {
  const [error, action, pending] = useActionState(createProfile, null);
  const [showInfo, setShowInfo] = useState(true);

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      {showInfo && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/60 p-6">
          <div role="dialog" aria-modal="true" className="max-w-sm rounded-lg bg-white p-6 text-black dark:bg-zinc-900 dark:text-white">
            <h2 className="text-xl font-bold">Why accurate info matters</h2>
            <p className="mt-2 text-sm">Real details help Loco Chat show you what is actually around you:</p>
            <ul className="mt-2 list-disc pl-5 text-sm">
              <li>Local discovery</li>
              <li>Relevant recommendations</li>
              <li>Jobs and events</li>
              <li>Businesses near you</li>
              <li>Community connections</li>
            </ul>
            <p className="mt-3 text-sm">Your privacy comes first: other people only see your city and area, never your exact location.</p>
            <button onClick={() => setShowInfo(false)} className="mt-4 w-full rounded bg-black p-3 font-medium text-white dark:bg-white dark:text-black">
              Got it
            </button>
          </div>
        </div>
      )}

      <h1 className="text-3xl font-bold">Create your profile</h1>
      <form action={action} className="flex flex-col gap-3">
        <input name="displayName" placeholder="Your name" required maxLength={50} className={input} />
        <input name="username" placeholder="Username (letters, numbers, _)" required maxLength={20} autoCapitalize="none" className={input} />
        <textarea name="bio" placeholder="Short bio (optional)" maxLength={160} rows={3} className={input} />
        <select name="country" disabled className={input}><option>South Africa</option></select>
        <select name="province" required defaultValue="" className={input}>
          <option value="" disabled>Province</option>
          {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <input name="city" placeholder="City (e.g. Durban)" required maxLength={60} className={input} />
        <input name="area" placeholder="Area (e.g. Umlazi, optional)" maxLength={60} className={input} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={pending} className="rounded bg-black p-3 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black">
          {pending ? "Saving..." : "Save profile"}
        </button>
      </form>
    </main>
  );
}
