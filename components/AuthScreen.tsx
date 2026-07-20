import Link from "next/link";
import Image from "next/image";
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
        <Image
          className="auth-key-art"
          src="/aster-observatory.png"
          alt="Aster Academy Learning Portal, illustrated as a warm observatory beneath a constellation sky."
          fill
          priority
          unoptimized
          sizes="(max-width: 820px) 100vw, 58vw"
        />
        <div className="auth-depth" aria-hidden="true">
          <span className="orbit orbit-one" />
          <span className="orbit orbit-two" />
          <span className="floating-star star-one">✦</span>
          <span className="floating-star star-two">✧</span>
          <span className="floating-star star-three">✦</span>
        </div>
        <div className="auth-scene-title">
          <span>Aster Academy</span>
          <small>Learning portal</small>
        </div>
        <div className="auth-story">
          <span>01</span>
          <p>Look closer.</p>
          <strong>Three classes. One clear path through the week.</strong>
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
