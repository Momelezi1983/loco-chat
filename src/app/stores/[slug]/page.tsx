import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, desc, eq, isNull, or } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { products, profiles, stores, users } from "@/db/schema";
import { formatPrice } from "@/lib/money";
import PhotoViewer from "@/components/PhotoViewer";
import { deleteProduct, setStoreVisibility, toggleAvailability } from "./actions";

export default async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const { slug } = await params;
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) notFound();

  const [s] = await db
    .select({
      id: stores.id,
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

  const items = await db
    .select({
      id: products.id,
      name: products.name,
      description: products.description,
      priceCents: products.priceCents,
      available: products.available,
      images: products.images,
    })
    .from(products)
    .where(and(eq(products.storeId, s.id), isNull(products.deletedAt)))
    .orderBy(desc(products.createdAt))
    .limit(100);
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
        {isOwner && (
          <div className="mt-2 flex items-center gap-3 text-xs text-zinc-500">
            <span>
              This is your store. Status: {s.status === "active" ? "visible to everyone" : s.status === "draft" ? "hidden" : s.status}.
            </span>
            {(s.status === "active" || s.status === "draft") && (
              <form action={setStoreVisibility}>
                <input type="hidden" name="slug" value={slug} />
                <button className="underline">{s.status === "active" ? "Hide store" : "Show store"}</button>
              </form>
            )}
          </div>
        )}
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

            <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Items ({items.length})</h2>
          {isOwner && (
            <Link href={`/stores/${slug}/add-item`} className="rounded bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black">
              Add item
            </Link>
          )}
        </div>
        {items.length === 0 && (
          <p className="rounded border p-4 text-sm">
            {isOwner ? "Add your first item so customers can see what you sell and what it costs." : "No items listed yet."}
          </p>
        )}
        <ul className="flex flex-col gap-3">
          {items.map((it) => (
            <li key={it.id} className="rounded border p-4">
              <div className="flex items-start justify-between gap-2">
                <Link href={`/stores/${slug}/item/${it.id}`} className="font-semibold underline">{it.name}</Link>
                <p className="font-semibold">{formatPrice(it.priceCents)}</p>
              </div>
              <p className={`text-xs ${it.available ? "text-green-700" : "text-red-600"}`}>
                {it.available ? "Available" : "Sold out"}
              </p>
              {it.description && <p className="mt-1 whitespace-pre-wrap text-sm">{it.description}</p>}
              <PhotoViewer images={it.images} alt={it.name} />
              {isOwner && (
                <div className="mt-3 flex gap-4 text-xs">
                  <form action={toggleAvailability}>
                    <input type="hidden" name="productId" value={it.id} />
                    <button className="underline">{it.available ? "Mark sold out" : "Mark available"}</button>
                  </form>
                  <form action={deleteProduct}>
                    <input type="hidden" name="productId" value={it.id} />
                    <button className="text-red-600 underline">Delete</button>
                  </form>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
