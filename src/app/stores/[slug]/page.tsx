import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, eq, or } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { profiles, stores, users } from "@/db/schema";

export default async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const { slug } = await params;
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) notFound();

  const [s] = await db
    .select({
      name: stores.name,
      description: stores.description,
      category: stores.category,
      status: stores.status,
      ownerId: stores.ownerId,
      province: stores.province,
      city: stores.city,
      area: stores.area,
      streetAddress: stores.streetAddress,
      showAddress: stores.showAddress,
      phone: stores.phone,
      email: stores.email,
      collection: stores.collection,
      localDelivery: stores.localDelivery,
      nationwideDelivery: stores.nationwideDelivery,
      deliveryNotes: stores.deliveryNotes,
      verifiedAt: stores.verifiedAt,
      createdAt: stores.createdAt,
      ownerName: profiles.displayName,
      ownerUsername: profiles.username,
      memberSince: users.createdAt,
    })
    .from(stores)
    .innerJoin(profiles, eq(profiles.userId, stores.ownerId))
    .innerJoin(users, eq(users.id, stores.ownerId))
    .where(and(eq(stores.slug, slug), or(eq(stores.status, "active"), eq(stores.ownerId, me))))
    .limit(1);
  if (!s) notFound();

  const isOwner = s.ownerId === me;
  const place = [s.area, s.city, s.province].filter(Boolean).join(", ");
  const ways = [s.collection && "Collection in person", s.localDelivery && "Local delivery", s.nationwideDelivery && "Nationwide delivery"].filter(Boolean);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-6">
      <Link href="/stores" className="text-sm underline">All stores</Link>

      <section className="rounded border p-4">
        <h1 className="text-2xl font-bold">
          {s.name}
          {s.verifiedAt && <span className="ml-2 rounded bg-green-100 px-2 py-0.5 align-middle text-xs font-medium text-green-800">Verified</span>}
        </h1>
        <p className="text-sm text-zinc-500">{s.category}</p>
        <p className="mt-2 whitespace-pre-wrap text-sm">{s.description}</p>
        {isOwner && <p className="mt-2 text-xs text-zinc-500">This is your store. Status: {s.status}.</p>}
      </section>

      <section className="rounded border p-4 text-sm">
        <h2 className="font-semibold">Run by</h2>
        <p>
          <Link href={`/u/${s.ownerUsername}`} className="underline">{s.ownerName}</Link>{" "}
          <span className="text-zinc-500">@{s.ownerUsername}</span>
        </p>
        <p className="text-zinc-500">
          Member since {s.memberSince.toLocaleDateString("en-ZA", { month: "long", year: "numeric" })}
        </p>
        {!s.verifiedAt && <p className="mt-1 text-xs text-zinc-500">This store has not been identity-verified yet.</p>}
      </section>

      <section className="rounded border p-4 text-sm">
        <h2 className="font-semibold">Contact and location</h2>
        <p>{place}</p>
        {s.showAddress && s.streetAddress && <p>{s.streetAddress}</p>}
        {s.phone && <p>Phone: <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="underline">{s.phone}</a></p>}
        {s.email && <p>Email: <a href={`mailto:${s.email}`} className="underline">{s.email}</a></p>}
      </section>

      <section className="rounded border p-4 text-sm">
        <h2 className="font-semibold">Getting your items</h2>
        <p>{ways.join(" · ")}</p>
        {s.deliveryNotes && <p className="mt-1 whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">{s.deliveryNotes}</p>}
      </section>

      <section className="rounded border border-amber-500 p-4 text-sm">
        <h2 className="font-semibold">Stay safe</h2>
        <p>Chat with the seller before you buy. Do not pay in advance to someone you cannot verify, and be careful with sellers who ask you to move the conversation or the payment outside Loco Chat.</p>
      </section>

      <p className="text-sm text-zinc-500">Items and chat are coming next.</p>
    </main>
  );
}
