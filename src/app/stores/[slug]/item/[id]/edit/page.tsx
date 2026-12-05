import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { products, stores } from "@/db/schema";
import EditProductForm from "./EditProductForm";

export default async function EditItemPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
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
    })
    .from(products)
    .innerJoin(stores, eq(stores.id, products.storeId))
    .where(and(eq(products.id, id), eq(stores.slug, slug), eq(stores.ownerId, me), isNull(products.deletedAt)))
    .limit(1);
  if (!it) notFound();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Edit item</h1>
        <Link href={`/stores/${slug}/item/${it.id}`} className="text-sm underline">Cancel</Link>
      </div>
      <EditProductForm
        slug={slug}
        product={{
          id: it.id,
          name: it.name,
          description: it.description ?? "",
          price: (it.priceCents / 100).toFixed(2),
          available: it.available,
          images: it.images,
        }}
      />
    </main>
  );
}
