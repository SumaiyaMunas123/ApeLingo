import { useState } from "react";
import { CameraButton } from "../components/home/CameraButton";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../i18n/strings";

/**
 * Home — Step 1.
 * Shows the real layout. Camera / type do not send data yet.
 */
export function HomePage() {
  const { lang } = useLanguage();
  const copy = t(lang);
  const [typedNotice, setTypedNotice] = useState(false);

  return (
    <div className="flex flex-col gap-8 pt-4">
      <div className="space-y-3 text-center">
        <h1 className="text-3xl font-semibold leading-tight text-ink">
          <span lang="si">{copy.appNameApe}</span>
          {copy.appNameRest}
        </h1>
        <p className="text-lg leading-relaxed text-muted">{copy.tagline}</p>
      </div>

      <CameraButton />

      <button
        type="button"
        onClick={() => setTypedNotice(true)}
        className="text-center text-base font-medium text-brand underline-offset-4 hover:text-brand-hover hover:underline"
      >
        {copy.typeInstead}
      </button>
      {typedNotice ? (
        <p className="text-center text-sm leading-relaxed text-muted">
          {copy.laterType}
        </p>
      ) : null}

      {/* Sample of the result card look. These strings are labels, not a fake board. */}
      <Card>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge kind="verified" lang={lang} />
            <Badge kind="unverified" lang={lang} />
          </div>
          <SampleLine
            label={lang === "ta" ? "மூலம்" : "Original"}
            body={lang === "ta" ? "பலகை உரை இங்கே வரும்" : "Board text will appear here"}
          />
          <SampleLine
            label={lang === "ta" ? "தமிழ்" : "Tamil"}
            body={lang === "ta" ? "பொருள் இங்கே வரும்" : "Meaning will appear here"}
            lang="ta"
          />
          <SampleLine
            label={lang === "ta" ? "ஆங்கிலம்" : "English"}
            body={lang === "ta" ? "பொருள் இங்கே வரும்" : "Meaning will appear here"}
          />
        </div>
      </Card>
    </div>
  );
}

function SampleLine({
  label,
  body,
  lang,
}: {
  label: string;
  body: string;
  lang?: string;
}) {
  return (
    <div>
      <p className="text-sm font-medium text-muted">{label}</p>
      <p lang={lang} className="mt-1 text-xl leading-snug text-ink">
        {body}
      </p>
    </div>
  );
}
