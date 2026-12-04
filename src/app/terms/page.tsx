import Link from "next/link";

export const metadata = { title: "Terms of Service | Loco Chat" };

export default function TermsPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-3 p-6 text-sm leading-6">
      <Link href="/" className="underline">Loco Chat</Link>
      <h1 className="text-3xl font-bold">Terms of Service</h1>
      <p className="text-zinc-500">Last updated: 4 December 2026</p>
      <p>By using Loco Chat you agree to these terms.</p>

      <h2 className="mt-2 text-lg font-semibold">Your account</h2>
      <p>You must be 18 or older. Give accurate information, keep your password private, and use only one account. You are responsible for what happens on your account.</p>

      <h2 className="mt-2 text-lg font-semibold">What you post</h2>
      <p>You own what you post, and you give Loco Chat permission to show it to other users as part of the service. Do not post anything illegal, harmful, hateful, deceptive, sexually explicit, or that belongs to someone else. Do not harass other people or use Loco Chat to scam or spam.</p>

      <h2 className="mt-2 text-lg font-semibold">Our rights</h2>
      <p>We may remove content or suspend accounts that break these terms or put other people at risk.</p>

      <h2 className="mt-2 text-lg font-semibold">Leaving</h2>
      <p>You can delete your account at any time from Settings.</p>

      <h2 className="mt-2 text-lg font-semibold">No guarantees</h2>
      <p>Loco Chat is provided as it is. We cannot promise it will always be available or error free, and we are not responsible for what other users post or for dealings between users.</p>

      <h2 className="mt-2 text-lg font-semibold">Changes</h2>
      <p>We may update these terms. Continuing to use Loco Chat after a change means you accept it.</p>

      <h2 className="mt-2 text-lg font-semibold">Contact</h2>
      <p>ndlovumome@gmail.com</p>
    </main>
  );
}
