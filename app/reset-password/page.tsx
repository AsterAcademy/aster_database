import { AuthScreen } from "@/components/AuthScreen";

export default function ResetPasswordPage() {
  return (
    <AuthScreen eyebrow="Account recovery" title="Choose a new password" description="Use at least 12 characters and a password you do not reuse elsewhere.">
      <form className="auth-form">
        <label className="field"><span>New password</span><input type="password" autoComplete="new-password" minLength={12} required /></label>
        <label className="field"><span>Confirm password</span><input type="password" autoComplete="new-password" minLength={12} required /></label>
        <button className="button primary wide" type="submit">Update password</button>
      </form>
    </AuthScreen>
  );
}
