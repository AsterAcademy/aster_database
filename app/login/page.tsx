import Link from "next/link";
import { signIn } from "@/app/actions";
import { AuthScreen } from "@/components/AuthScreen";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const configured = isSupabaseConfigured();
  return (
    <AuthScreen
      eyebrow="The Aster Learning Sky"
      title="Welcome back to Aster Academy"
      description="Sign in to continue exploring your courses, assignments, and feedback."
    >
      {error && <div className="error-message" role="alert">{error}</div>}
      <form className="auth-form" action={configured ? signIn : undefined}>
        <label className="field">
          <span>Email address</span>
          <input name="email" type="email" autoComplete="email" required placeholder="you@example.test" />
        </label>
        <label className="field">
          <span>Password</span>
          <input name="password" type="password" autoComplete="current-password" required minLength={8} placeholder="Enter your password" />
        </label>
        <div className="form-split">
          <label className="checkbox"><input type="checkbox" name="remember" /> Remember this device</label>
          <Link href="/forgot-password">Forgot password?</Link>
        </div>
        <button className="button primary wide" type="submit" disabled={!configured}>Sign in</button>
      </form>
      {!configured && (
        <div className="setup-note">
          <strong>Local preview mode</strong>
          <p>Supabase credentials are not configured yet. Explore the development dashboard while the database setup instructions remain available in the repository.</p>
          <Link className="button secondary wide" href="/dashboard">Explore preview</Link>
        </div>
      )}
      <p className="invitation-copy">Have an invitation? <Link href="/invitation">Accept it here</Link>.</p>
    </AuthScreen>
  );
}
