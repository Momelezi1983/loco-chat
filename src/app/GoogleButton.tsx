import { googleSignIn } from "./google-action";

export default function GoogleButton() {
  return (
    <form action={googleSignIn}>
      <button className="w-full rounded border p-3 font-medium">Continue with Google</button>
    </form>
  );
}
