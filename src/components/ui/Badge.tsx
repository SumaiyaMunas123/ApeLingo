type BadgeKind = "verified" | "unverified";

const labels = {
  verified: { en: "Verified", ta: "உறுதிப்படுத்தப்பட்டது" },
  unverified: { en: "Not verified yet", ta: "இன்னும் உறுதிப்படுத்தப்படவில்லை" },
};

type Props = {
  kind: BadgeKind;
  lang: "en" | "ta";
};

/**
 * Result badges. Used as a visual sample on Home in Step 1.
 * Real results wire this up in Step 5.
 */
export function Badge({ kind, lang }: Props) {
  const label = labels[kind][lang];

  if (kind === "verified") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-sm font-medium text-white">
        <CheckIcon />
        {label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full border border-line bg-transparent px-3 py-1 text-sm font-medium text-muted">
      {label}
    </span>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
