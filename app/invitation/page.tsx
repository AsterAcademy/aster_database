import { AuthScreen } from "@/components/AuthScreen";

export default function InvitationPage() {
  return (
    <AuthScreen eyebrow="Course invitation" title="Join Aster Academy" description="Invitation links are single-use and expire automatically.">
      <div className="invitation-card"><span className="item-icon">✦</span><div><strong>Invitation details appear here</strong><p>Open the secure invitation link from your instructor or administrator.</p></div></div>
      <button className="button primary wide" type="button" disabled>Accept invitation</button>
    </AuthScreen>
  );
}
