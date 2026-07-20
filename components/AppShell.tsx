import Link from "next/link";
import type { ReactNode } from "react";
import type { Profile } from "@/lib/domain";
import { signOut } from "@/app/actions";
import { Brand } from "./Brand";

const sharedLinks = [
  ["/dashboard", "Dashboard"],
  ["/courses", "Courses"],
  ["/calendar", "Calendar"],
  ["/observatory", "Observatory"],
  ["/notifications", "Notifications"],
  ["/search", "Search"],
] as const;

export function AppShell({
  profile,
  activePath,
  isDemo,
  children,
}: {
  profile: Profile;
  activePath: string;
  isDemo: boolean;
  children: ReactNode;
}) {
  const roleLinks =
    profile.role === "administrator"
      ? [
          ["/admin", "Admin"],
          ["/admin/users", "Users"],
          ["/admin/audit", "Audit log"],
        ]
      : profile.role === "instructor"
        ? [
            ["/instructor", "Instructor"],
            ["/instructor/review", "Review queue"],
            ["/instructor/gradebook", "Gradebook"],
          ]
        : [["/grades", "My grades"]];

  return (
    <div className="app-frame">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <aside className="sidebar">
        <Link href="/dashboard" className="brand-link">
          <Brand />
        </Link>
        <nav aria-label="Primary navigation">
          {[...sharedLinks, ...roleLinks].map(([href, label]) => (
            <Link
              href={href}
              key={href}
              className={
                activePath === href || activePath.startsWith(`${href}/`)
                  ? "nav-link active"
                  : "nav-link"
              }
              aria-current={
                activePath === href || activePath.startsWith(`${href}/`)
                  ? "page"
                  : undefined
              }
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-foot">
          {isDemo && <span className="demo-chip">Development preview</span>}
          <Link href="/profile" className="profile-link">
            <span className="avatar" aria-hidden="true">
              {profile.firstName.charAt(0)}
            </span>
            <span>
              <strong>{profile.displayName}</strong>
              <small>{profile.role}</small>
            </span>
          </Link>
          {!isDemo && (
            <form action={signOut}>
              <button className="text-button" type="submit">
                Sign out
              </button>
            </form>
          )}
        </div>
      </aside>
      <header className="mobile-header">
        <Brand compact />
        <span>{profile.firstName}</span>
      </header>
      <main id="main-content" className="main-content" tabIndex={-1}>
        {children}
      </main>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {sharedLinks.slice(0, 4).map(([href, label]) => (
          <Link href={href} key={href}>
            <small>{label}</small>
          </Link>
        ))}
      </nav>
    </div>
  );
}
