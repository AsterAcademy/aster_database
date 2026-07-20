import Image from "next/image";

export function Brand({ compact = false }: { compact?: boolean }) {
  const logoPath = process.env.NEXT_PUBLIC_BRAND_LOGO_PATH;

  return (
    <div className="brand" aria-label="Aster Academy">
      {logoPath ? (
        <Image
          className="brand-logo"
          src={logoPath}
          alt="Aster Academy."
          width={190}
          height={48}
          unoptimized
        />
      ) : (
        <span className="brand-mark" aria-hidden="true">
          A
        </span>
      )}
      {!compact && (
        <span className="brand-copy">
          <strong>Aster Academy</strong>
          <small>Learning Portal</small>
        </span>
      )}
    </div>
  );
}
