import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import DeleteForm from "./DeleteForm";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Settings</h1>
        <Link href="/" className="text-sm underline">Home</Link>
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Signed in as {session.user.email}</p>
      <DeleteForm />
    </main>
  );
}
