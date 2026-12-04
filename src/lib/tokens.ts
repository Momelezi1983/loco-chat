import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "@/db";
import { emailTokens } from "@/db/schema";
import { sendEmail } from "@/lib/email";

type TokenType = "verify" | "reset";

const appUrl = () => process.env.APP_URL ?? "http://localhost:3000";
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

async function issue(userId: string, type: TokenType, ttlMinutes: number) {
  const token = randomBytes(32).toString("base64url");
  await db
    .delete(emailTokens)
    .where(and(eq(emailTokens.userId, userId), eq(emailTokens.type, type), isNull(emailTokens.usedAt)));
  await db.insert(emailTokens).values({
    userId,
    type,
    tokenHash: hash(token),
    expiresAt: new Date(Date.now() + ttlMinutes * 60_000),
  });
  return token;
}

export async function sendVerificationEmail(userId: string, email: string) {
  const link = `${appUrl()}/verify?token=${await issue(userId, "verify", 60 * 24)}`;
  await sendEmail(
    email,
    "Verify your Loco Chat email",
    `<p>Welcome to Loco Chat.</p><p><a href="${link}">Verify my email</a></p><p>This link expires in 24 hours.</p>`,
    `Verify your email: ${link}\nThis link expires in 24 hours.`,
  );
}

export async function sendResetEmail(userId: string, email: string) {
  const link = `${appUrl()}/reset-password?token=${await issue(userId, "reset", 60)}`;
  await sendEmail(
    email,
    "Reset your Loco Chat password",
    `<p>We received a request to reset your password.</p><p><a href="${link}">Choose a new password</a></p><p>This link expires in 1 hour. If you did not ask for this, ignore this email.</p>`,
    `Reset your password: ${link}\nThis link expires in 1 hour. If you did not ask for this, ignore this email.`,
  );
}

export async function isTokenValid(token: string, type: TokenType): Promise<boolean> {
  const [row] = await db
    .select({ id: emailTokens.id })
    .from(emailTokens)
    .where(
      and(
        eq(emailTokens.tokenHash, hash(token)),
        eq(emailTokens.type, type),
        isNull(emailTokens.usedAt),
        gt(emailTokens.expiresAt, new Date()),
      ),
    )
    .limit(1);
  return !!row;
}

// Single atomic statement: a link can only be used once, even by simultaneous requests.
export async function consumeToken(token: string, type: TokenType): Promise<string | null> {
  const [row] = await db
    .update(emailTokens)
    .set({ usedAt: new Date() })
    .where(
      and(
        eq(emailTokens.tokenHash, hash(token)),
        eq(emailTokens.type, type),
        isNull(emailTokens.usedAt),
        gt(emailTokens.expiresAt, new Date()),
      ),
    )
    .returning({ userId: emailTokens.userId });
  return row?.userId ?? null;
}
