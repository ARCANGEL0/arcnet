import type { Lang } from "@/lib/i18n";

const box = { width: 21, height: 14, preserveAspectRatio: "xMidYMid slice", "aria-hidden": true } as const;

export default function Flag({ l }: { l: Lang }) {
  switch (l) {
    case "en": return (
      <svg viewBox="0 0 60 40" {...box}>
        <rect width="60" height="40" fill="#012169" />
        <path d="M0 0L60 40M60 0L0 40" stroke="#fff" strokeWidth="8" />
        <path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" strokeWidth="3" />
        <path d="M30 0V40M0 20H60" stroke="#fff" strokeWidth="12" />
        <path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="7" />
      </svg>
    );
    case "pt": return (
      <svg viewBox="0 0 60 40" {...box}>
        <rect width="60" height="40" fill="#E1001A" />
        <rect width="24" height="40" fill="#006600" />
        <circle cx="24" cy="20" r="8" fill="none" stroke="#FFE000" strokeWidth="2.4" />
        <path d="M20.5 15.5H27.5V22Q27.5 25.5 24 26.5Q20.5 25.5 20.5 22Z" fill="#fff" />
        <path d="M22 17H26V21.6Q26 23.8 24 24.6Q22 23.8 22 21.6Z" fill="#E1001A" />
      </svg>
    );
    case "es": return (
      <svg viewBox="0 0 60 40" {...box}>
        <rect width="60" height="40" fill="#AA151B" />
        <rect y="10" width="60" height="20" fill="#F1BF00" />
      </svg>
    );
    case "de": return (
      <svg viewBox="0 0 60 40" {...box}>
        <rect width="60" height="14" fill="#000" />
        <rect y="13" width="60" height="14" fill="#DD0000" />
        <rect y="26" width="60" height="14" fill="#FFCE00" />
      </svg>
    );
    case "fr": return (
      <svg viewBox="0 0 60 40" {...box}>
        <rect width="20" height="40" fill="#002654" />
        <rect x="20" width="20" height="40" fill="#fff" />
        <rect x="40" width="20" height="40" fill="#ED2939" />
      </svg>
    );
    case "it": return (
      <svg viewBox="0 0 60 40" {...box}>
        <rect width="20" height="40" fill="#009246" />
        <rect x="20" width="20" height="40" fill="#fff" />
        <rect x="40" width="20" height="40" fill="#CE2B37" />
      </svg>
    );
    default: return (
      <svg viewBox="0 0 27 18" {...box}>
        <rect width="27" height="18" fill="#0D5EAF" />
        {[2, 6, 10, 14].map((y) => <rect key={y} y={y} width="27" height="2" fill="#fff" />)}
        <rect width="10" height="10" fill="#0D5EAF" />
        <rect x="4" width="2" height="10" fill="#fff" />
        <rect y="4" width="10" height="2" fill="#fff" />
      </svg>
    );
  }
}
