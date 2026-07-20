import { AppShell } from "@/components/AppShell";
import { PortalView } from "@/components/PortalViews";
import { getPortalData } from "@/lib/portal-data";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function PortalPage({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path: segments } = await params;
  const path = `/${segments.join("/")}`;
  const baseData = await getPortalData();

  if (!baseData) {
    return (
      <main className="setup-page">
        <div className="setup-card">
          <span className="brand-mark" aria-hidden="true">✦</span>
          <p className="eyebrow">Configuration required</p>
          <h1>{isSupabaseConfigured() ? "Sign in to continue" : "Connect the Aster Academy database"}</h1>
          <p>{isSupabaseConfigured() ? "Your session is missing or expired." : "Set the Supabase environment values, apply the migration, and seed development data before using protected portal routes."}</p>
          <Link className="button primary" href="/login">Return to sign in</Link>
        </div>
      </main>
    );
  }

  const role =
    path.startsWith("/admin")
      ? "administrator"
      : path.startsWith("/instructor")
        ? "instructor"
        : baseData.profile.role;
  const data = {
    ...baseData,
    profile: { ...baseData.profile, role },
  };

  return (
    <AppShell profile={data.profile} activePath={path} isDemo={data.isDemo}>
      <PortalView path={path} data={data} />
    </AppShell>
  );
}
