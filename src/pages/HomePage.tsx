import { useState } from "react";
import { CameraButton } from "../components/home/CameraButton";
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
    </div>
  );
}
