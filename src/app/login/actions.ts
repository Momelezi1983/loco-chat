"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function login(_prev: string | null, formData: FormData) {
  const email = String(formData.get("email") ?? "").toLowerCase();
  const ip = await clientIp();

  const allowed =
    (await rateLimit(`login:ip:${ip}`, 20, 900)) &&
    (await rateLimit(`login:email:${email}`, 5, 900));
  if (!allowed) return "Too many attempts. Please try again in 15 minutes.";

  try {
    await signIn("credentials", {
      email,
      password: String(formData.get("password") ?? ""),
      redirectTo: "/",
    });
  } catch (e) {
    if (e instanceof AuthError) return "Incorrect email or password.";
    throw e;
  }
  return null;
}
