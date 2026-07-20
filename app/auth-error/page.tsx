import Link from "next/link";
import { AuthScreen } from "@/components/AuthScreen";

export default function AuthErrorPage() {
  return (
    <AuthScreen eyebrow="Sign-in help" title="We couldn’t complete sign-in" description="Your link may have expired or your session may have ended. No account details were exposed.">
      <Link className="button primary wide" href="/login">Return to sign in</Link>
    </AuthScreen>
  );
}
