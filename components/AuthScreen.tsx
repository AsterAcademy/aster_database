import Link from "next/link";
import type { ReactNode } from "react";
import { Brand } from "./Brand";

export function AuthScreen({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="auth-page">
      <section className="auth-art" aria-label="Aster Academy portal introduction">
        <div className="auth-institution">
          <span className="auth-monogram" aria-hidden="true">A</span>
          <p>Aster Academy</p>
          <h2>Courses, assignments, and feedback in one secure place.</h2>
          <dl>
            <div><dt>3</dt><dd>current courses</dd></div>
            <div><dt>1</dt><dd>student portal</dd></div>
          </dl>
        </div>
      </section>
      <section className="auth-panel">
        <Link href="/login" className="brand-link">
          <Brand />
        </Link>
        <div className="auth-card">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p>{description}</p>
          {children}
        </div>
        <p className="privacy-note">
          Student information stays private. Need help? Contact your Aster Academy administrator.
        </p>
      </section>
    </main>
  );
}
