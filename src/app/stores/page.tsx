import Link from "next/link";
import { redirect } from "next/navigation";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { products, profiles, stores } from "@/db/schema";

export default async function StoresPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const [mine] = await db.select().from(profiles).where(eq(profiles.userId, me)).limit(1);
  if (!mine) redirect("/profile/create");

  const [myStore] = await db.select({ slug: stores.slug }).from(stores).where(eq(stores.ownerId, me)).limit(1);

  const q = ((await searchParams).q ?? "").trim().slice(0, 60);
  const pattern = `%${q.replace(/[\\%_]/g, "\\$&")}%`;

  const rows = await db
    .select({
      slug: stores.slug,
      name: stores.name,
      category: stores.category,
      city: stores.city,
      province: stores.province,
      verifiedAt: stores.verifiedAt,
      collection: stores.collection,
      localDelivery: stores.localDelivery,
      nationwideDelivery: stores.nationwideDelivery,
      sameCity: sql<boolean>`lower(${stores.city}) = lower(${mine.city ?? ""})`,
    })
    .from(stores)
    .where(and(eq(stores.status, "active"), q ? or(ilike(stores.name, pattern), ilike(stores.category, pattern), sql`exists (select 1 from ${products} where ${products.storeId} = ${stores.id} and ${products.deletedAt} is null and ${products.name} ilike ${pattern})`) : undefined))
    .orderBy(
      sql`lower(${stores.city}) = lower(${mine.city ?? ""}) desc`,
      sql`${stores.province} = ${mine.province ?? ""} desc`,
      desc(stores.createdAt),
    )
    .limit(50);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Stores</h1>
        <Link href="/" className="text-sm underline">Home</Link>
      </div>

      <Link
        href={myStore ? `/stores/${myStore.slug}` : "/stores/new"}
        className="rounded bg-black p-3 text-center text-sm font-medium text-white dark:bg-white dark:text-black"
      >
        {myStore ? "My store" : "Open your store"}
      </Link>

      <form className="flex gap-2">
        <input name="q" defaultValue={q} placeholder="Search stores or items" maxLength={60} className="flex-1 rounded border p-3" />
        <button className="rounded border px-4 font-medium">Search</button>
      </form>

      {rows.length === 0 && <p className="rounded border p-4 text-sm">{q ? "No stores match that search." : "No stores yet. Be the first to open one."}</p>}

      <ul className="flex flex-col gap-3">
        {rows.map((s) => (
          <li key={s.slug}>
            <Link href={`/stores/${s.slug}`} className="block rounded border p-4">
              <p className="font-semibold">
                {s.name}
                {s.verifiedAt && <span className="ml-2 rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Verified</span>}
              </p>
              <p className="text-sm text-zinc-500">{s.category}</p>
              <p className="text-sm">
                {s.city}, {s.province}
                {s.sameCity && <span className="ml-2 rounded bg-zinc-200 px-2 py-0.5 text-xs dark:bg-zinc-800">In your city</span>}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {[s.collection && "Collection", s.localDelivery && "Local delivery", s.nationwideDelivery && "Nationwide delivery"].filter(Boolean).join(" · ")}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
