"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const discoveries = [
  {
    id: "math",
    label: "Math notebook",
    title: "The Pattern Atlas",
    copy: "Every plotted point is a clue. Your next Math checkpoint is ready when you are.",
    href: "/courses/10000000-0000-0000-0000-000000000001",
    action: "Open Mathematics",
  },
  {
    id: "computer-science",
    label: "Observatory laptop",
    title: "The Signal Console",
    copy: "A tiny function is waiting to be tested. Clean inputs make brighter signals.",
    href: "/courses/10000000-0000-0000-0000-000000000002",
    action: "Open Computer Science",
  },
  {
    id: "humanities",
    label: "Humanities volume",
    title: "The Archive of Voices",
    copy: "One source can hold several perspectives. Read closely before choosing your evidence.",
    href: "/courses/10000000-0000-0000-0000-000000000003",
    action: "Open Humanities",
  },
] as const;

export function ObservatoryExperience() {
  const [activeId, setActiveId] = useState<(typeof discoveries)[number]["id"]>("math");
  const active = discoveries.find((item) => item.id === activeId) ?? discoveries[0];

  return (
    <section className="observatory-experience" aria-labelledby="observatory-title">
      <div className="observatory-copy">
        <p className="eyebrow">Optional learning world</p>
        <h1 id="observatory-title">Aster Observatory</h1>
        <p>
          No driving. No game controls. Choose an object in the scene to find a
          course connection, then return to your regular workspace at any time.
        </p>
        <Link className="button secondary compact" href="/dashboard">
          Back to dashboard
        </Link>
      </div>

      <div className="observatory-stage">
        <Image
          src="/aster-observatory.png"
          alt="A small illustrated observatory on a floating hill beneath a constellation sky."
          fill
          priority
          unoptimized
          sizes="(max-width: 820px) 100vw, 78vw"
        />
        <div className="observatory-vignette" aria-hidden="true" />
        {discoveries.map((item, index) => (
          <button
            className={`discovery-point discovery-${item.id}${activeId === item.id ? " active" : ""}`}
            type="button"
            key={item.id}
            aria-label={`Discover ${item.label}`}
            aria-pressed={activeId === item.id}
            onClick={() => setActiveId(item.id)}
          >
            <span>{index + 1}</span>
          </button>
        ))}
        <div className="discovery-card" role="status" aria-live="polite">
          <span className="discovery-kicker">Discovery</span>
          <h2>{active.title}</h2>
          <p>{active.copy}</p>
          <Link href={active.href}>{active.action} →</Link>
        </div>
      </div>

      <p className="observatory-hint">
        Tip: the three numbered markers map to the three classes in your current term.
      </p>
    </section>
  );
}
