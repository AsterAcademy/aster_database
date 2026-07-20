import Link from "next/link";
import { AuthScreen } from "@/components/AuthScreen";

export default function ForgotPasswordPage() {
  return (
    <AuthScreen eyebrow="Account recovery" title="Reset your password" description="Enter your email. If an account is eligible, we’ll send secure recovery instructions.">
      <form className="auth-form">
        <label className="field"><span>Email address</span><input type="email" autoComplete="email" required /></label>
        <button className="button primary wide" type="submit">Send recovery instructions</button>
      </form>
      <Link href="/login">← Back to sign in</Link>
    </AuthScreen>
  );
}
