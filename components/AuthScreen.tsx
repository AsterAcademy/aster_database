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
      <section className="auth-art" aria-label="An illustrated observatory under a learning sky">
        <div className="sky-stars" aria-hidden="true">
          {Array.from({ length: 26 }).map((_, index) => <i key={index} />)}
        </div>
        <div className="observatory" aria-hidden="true">
          <span className="dome" />
          <span className="building" />
          <span className="telescope">⌕</span>
        </div>
        <div className="auth-quote">
          <p>“The important thing is not to stop questioning.”</p>
          <span>— Albert Einstein</span>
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
