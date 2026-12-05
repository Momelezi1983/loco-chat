import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, eq, isNull, or } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { products, profiles, stores } from "@/db/schema";
import PhotoViewer from "@/components/PhotoViewer";
import { formatPrice } from "@/lib/money";
import { toggleAvailability } from "../../actions";

export default async function ItemPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const { slug, id } = await params;
  if (!/^[a-z0-9-]{3,60}$/.test(slug) || !z.string().uuid().safeParse(id).success) notFound();

  const [it] = await db
    .select({
      id: products.id,
      name: products.name,
      description: products.description,
      priceCents: products.priceCents,
      available: products.available,
      images: products.images,
      storeName: stores.name,
      ownerId: stores.ownerId,
      city: stores.city,
      province: stores.province,
      collection: stores.collection,
      localDelivery: stores.localDelivery,
      nationwideDelivery: stores.nationwideDelivery,
      deliveryNotes: stores.deliveryNotes,
      verifiedAt: stores.verifiedAt,
      ownerName: profiles.displayName,
      ownerUsername: profiles.username,
    })
    .from(products)
    .innerJoin(stores, eq(stores.id, products.storeId))
    .innerJoin(profiles, eq(profiles.userId, stores.ownerId))
    .where(
      and(
        eq(products.id, id),
        eq(stores.slug, slug),
        isNull(products.deletedAt),
        or(eq(stores.status, "active"), eq(stores.ownerId, me)),
      ),
    )
    .limit(1);
  if (!it) notFound();

  const isOwner = it.ownerId === me;
  const ways = [it.collection && "Collection in person", it.localDelivery && "Local delivery", it.nationwideDelivery && "Nationwide delivery"].filter(Boolean);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-6">
      <Link href={`/stores/${slug}`} className="text-sm underline">Back to {it.storeName}</Link>

      <section className="rounded border p-4">
        <div className="flex items-start justify-between gap-2">
          <h1 className="text-2xl font-bold">{it.name}</h1>
          <p className="text-xl font-bold">{formatPrice(it.priceCents)}</p>
        </div>
        <p className={`text-sm ${it.available ? "text-green-700" : "text-red-600"}`}>
          {it.available ? "Available" : "Sold out"}
        </p>
        <PhotoViewer images={it.images} alt={it.name} size="h-40 w-40" />
        {it.description && <p className="mt-3 whitespace-pre-wrap text-sm">{it.description}</p>}

        {isOwner && (
          <div className="mt-4 flex gap-4 text-sm">
            <Link href={`/stores/${slug}/item/${it.id}/edit`} className="underline">Edit item</Link>
            <form action={toggleAvailability}>
              <input type="hidden" name="productId" value={it.id} />
              <button className="underline">{it.available ? "Mark sold out" : "Mark available"}</button>
            </form>
          </div>
        )}
      </section>

      <section className="rounded border p-4 text-sm">
        <h2 className="font-semibold">Sold by</h2>
        <p>
          <Link href={`/stores/${slug}`} className="underline">{it.storeName}</Link>
          {it.verifiedAt && <span className="ml-2 rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Verified</span>}
        </p>
        <p className="text-zinc-500">{it.city}, {it.province}</p>
        <p className="mt-1">
          Run by <Link href={`/u/${it.ownerUsername}`} className="underline">{it.ownerName}</Link>
        </p>
      </section>

      <section className="rounded border p-4 text-sm">
        <h2 className="font-semibold">Getting your items</h2>
        <p>{ways.join(" · ")}</p>
        {it.deliveryNotes && <p className="mt-1 whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">{it.deliveryNotes}</p>}
      </section>
    </main>
  );
}
