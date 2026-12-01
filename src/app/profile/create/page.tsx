import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import ProfileForm from "./ProfileForm";

export default async function CreateProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [existing] = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(eq(profiles.userId, session.user.id))
    .limit(1);
  if (existing) redirect("/");

  return <ProfileForm />;
}
