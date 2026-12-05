import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { stores } from "@/db/schema";
import ProductForm from "./ProductForm";

export default async function AddItemPage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const { slug } = await params;
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) notFound();

  const [store] = await db
    .select({ name: stores.name })
    .from(stores)
    .where(and(eq(stores.slug, slug), eq(stores.ownerId, me)))
    .limit(1);
  if (!store) notFound();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Add item</h1>
        <Link href={`/stores/${slug}`} className="text-sm underline">{store.name}</Link>
      </div>
      <ProductForm slug={slug} />
    </main>
  );
}
