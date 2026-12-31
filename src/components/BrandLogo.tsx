interface BrandLogoProps {
  onClick?: () => void;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ onClick, compact = false, className = '' }: BrandLogoProps) {
  const content = compact ? (
    <span
      className={`inline-flex items-center justify-center w-8 h-8 rounded-md bg-navy text-ivory dark:bg-lime-accent dark:text-navy font-display text-base font-semibold tracking-tight shrink-0 ${className}`}
    >
      B
    </span>
  ) : (
    <span
      className={`font-display text-[19px] font-semibold tracking-[-0.02em] text-navy dark:text-ivory whitespace-nowrap shrink-0 ${className}`}
    >
      BRIEFREADY
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-accent rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-80"
        aria-label="BRIEFREADY home"
      >
        {content}
      </button>
    );
  }

  return content;
}
