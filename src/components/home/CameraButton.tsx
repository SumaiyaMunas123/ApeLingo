import { useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { t } from "../../i18n/strings";

/**
 * The one large red action on Home.
 * Step 1: it does not open the camera. Step 4 will attach <input capture>
 * and send the file to an Edge Function.
 */
export function CameraButton() {
  const { lang } = useLanguage();
  const copy = t(lang);
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={() => setNotice(copy.laterCamera)}
        className="flex h-40 w-40 flex-col items-center justify-center gap-3 rounded-full bg-brand text-white shadow-sm transition-colors hover:bg-brand-hover active:bg-brand-hover"
      >
        <CameraIcon />
        <span className="max-w-[7.5rem] text-center text-sm font-semibold leading-snug">
          {copy.cameraButton}
        </span>
      </button>
      <p className="text-center text-sm text-muted">{copy.cameraHint}</p>
      {notice ? (
        <p className="max-w-sm text-center text-sm leading-relaxed text-muted">
          {notice}
        </p>
      ) : null}
    </div>
  );
}

function CameraIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 7 10 5h4l1 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3Z"
        stroke="white"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="13" r="3.25" stroke="white" strokeWidth="1.8" />
    </svg>
  );
}
