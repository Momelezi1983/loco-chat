import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { profiles, stores } from "@/db/schema";
import StoreForm from "./StoreForm";

export default async function NewStorePage() {
  const session = await auth();
  const me = session?.user?.id;
  if (!me) redirect("/login");

  const [profile] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.userId, me)).limit(1);
  if (!profile) redirect("/profile/create");

  const [existing] = await db.select({ slug: stores.slug }).from(stores).where(eq(stores.ownerId, me)).limit(1);
  if (existing) redirect(`/stores/${existing.slug}`);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Open a store</h1>
        <Link href="/stores" className="text-sm underline">Stores</Link>
      </div>
      <StoreForm />
    </main>
  );
}
