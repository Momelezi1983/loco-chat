"use client";

import { useActionState } from "react";
import { createStore } from "./actions";
import { PROVINCES } from "@/lib/provinces";
import { STORE_CATEGORIES } from "@/lib/store-config";

const input = "rounded border p-3";

export default function StoreForm() {
  const [error, action, pending] = useActionState(createStore, null);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input name="name" placeholder="Store name" required maxLength={60} className={input} />
      <textarea name="description" placeholder="What do you sell? (at least 20 characters)" required maxLength={1000} rows={4} className={input} />
      <select name="category" required defaultValue="" className={input}>
        <option value="" disabled>Category</option>
        {STORE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>

      <h2 className="mt-2 font-semibold">Where are you based?</h2>
      <select name="province" required defaultValue="" className={input}>
        <option value="" disabled>Province</option>
        {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
      </select>
      <input name="city" placeholder="City" required maxLength={60} className={input} />
      <input name="area" placeholder="Area (optional)" maxLength={60} className={input} />
      <input name="streetAddress" placeholder="Street address (optional)" maxLength={120} className={input} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="showAddress" /> Show my address publicly
      </label>

      <h2 className="mt-2 font-semibold">Business contact</h2>
      <p className="text-xs text-zinc-500">Use your business details, not personal ones. Add at least one.</p>
      <input name="phone" type="tel" placeholder="Business phone" maxLength={20} className={input} />
      <input name="email" type="email" placeholder="Business email" maxLength={120} className={input} />

      <h2 className="mt-2 font-semibold">How customers get their items</h2>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="collection" defaultChecked /> Collection in person</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="localDelivery" /> Local delivery</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="nationwideDelivery" /> Nationwide delivery</label>
      <textarea name="deliveryNotes" placeholder="Delivery details, fees and areas (optional)" maxLength={300} rows={2} className={input} />

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={pending} className="rounded bg-black p-3 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black">
        {pending ? "Creating..." : "Create store"}
      </button>
    </form>
  );
}
