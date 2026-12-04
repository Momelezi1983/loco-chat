import Link from "next/link";

export const metadata = { title: "Privacy Policy | Loco Chat" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-3 p-6 text-sm leading-6">
      <Link href="/" className="underline">Loco Chat</Link>
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <p className="text-zinc-500">Last updated: 4 December 2026</p>
      <p>Loco Chat helps people connect with others, businesses and opportunities near them. This page explains what information we keep and why.</p>

      <h2 className="mt-2 text-lg font-semibold">What we collect</h2>
      <p>Your email address and a scrambled (hashed) version of your password, or your Google account email if you sign in with Google. Your profile details: name, username, bio, country, province, city and area. Your posts, photos, comments, likes, follows and notifications.</p>
      <p>We do not currently collect your precise GPS location. Your area is only what you type in yourself.</p>

      <h2 className="mt-2 text-lg font-semibold">How we use it</h2>
      <p>To run your account, show your profile and posts to other people, suggest people near you, and send emails such as email verification and password reset links. We do not sell your information and we do not use advertising trackers.</p>

      <h2 className="mt-2 text-lg font-semibold">What other people see</h2>
      <p>Your name, username, bio, city, area and posts can be seen by other Loco Chat users. Your email address is never shown to other users.</p>

      <h2 className="mt-2 text-lg font-semibold">Services we rely on</h2>
      <p>We use Vercel for hosting and photo storage, Neon for our database, Resend to send emails, and Google if you choose to sign in with Google. These providers process data on our behalf to keep Loco Chat running.</p>

      <h2 className="mt-2 text-lg font-semibold">Cookies</h2>
      <p>We use a cookie to keep you logged in. We do not use advertising or tracking cookies.</p>

      <h2 className="mt-2 text-lg font-semibold">Your choices</h2>
      <p>You can delete your account at any time from Settings. This removes your profile, posts, photos, comments and follows. Copies may remain in backups for a short period. To ask for a copy of your information or to correct it, email us at the address below.</p>

      <h2 className="mt-2 text-lg font-semibold">Security</h2>
      <p>Passwords are stored hashed, connections use HTTPS, and login attempts are rate limited. No system is perfectly secure, so please use a strong password.</p>

      <h2 className="mt-2 text-lg font-semibold">Age</h2>
      <p>Loco Chat is for people aged 18 and older.</p>

      <h2 className="mt-2 text-lg font-semibold">Changes</h2>
      <p>We may update this policy. The date at the top shows when it last changed.</p>

      <h2 className="mt-2 text-lg font-semibold">Contact</h2>
      <p>ndlovumome@gmail.com</p>
    </main>
  );
}
