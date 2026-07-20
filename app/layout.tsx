import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const headerStore = await headers();
  const requestedHost = headerStore.get("x-forwarded-host") ?? headerStore.get("host") ?? "";
  const host = /^[a-z0-9.-]+(?::\d+)?$/i.test(requestedHost)
    ? requestedHost
    : "learn.asteracademy.xyz";
  const protocol =
    headerStore.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;
  const description =
    "A secure learning portal for Aster Academy courses, assignments, submissions, grades, and administration.";

  return {
    metadataBase: new URL(origin),
    title: {
      default: "Aster Academy Learning Portal",
      template: "%s · Aster Academy",
    },
    description,
    applicationName: "Aster Academy Learning Portal",
    openGraph: {
      type: "website",
      url: origin,
      title: "Aster Academy Learning Portal",
      description,
      images: [
        {
          url: "/aster-observatory.png",
          width: 1536,
          height: 1024,
          alt: "Aster Academy Learning Portal observatory",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Aster Academy Learning Portal",
      description,
      images: ["/aster-observatory.png"],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
