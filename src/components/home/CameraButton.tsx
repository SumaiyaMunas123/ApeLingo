import { useLanguage } from "../../context/LanguageContext";
import { t } from "../../i18n/strings";

export function CameraButton({
  disabled,
  onFileSelected,
}: {
  disabled: boolean;
  onFileSelected: (file: File) => void;
}) {
  const { lang } = useLanguage();
  const copy = t(lang);

  return (
    <div className="flex flex-col items-center gap-4">
      <label
        className={`flex h-40 w-40 flex-col items-center justify-center gap-3 rounded-full bg-brand text-white shadow-sm transition-colors ${
          disabled
            ? "cursor-not-allowed opacity-60"
            : "cursor-pointer hover:bg-brand-hover active:bg-brand-hover"
        }`}
      >
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          disabled={disabled}
          className="sr-only"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) onFileSelected(file);
            event.currentTarget.value = "";
          }}
        />
        <CameraIcon />
        <span className="max-w-[7.5rem] text-center text-sm font-semibold leading-snug">
          {copy.cameraButton}
        </span>
      </label>
      <p className="text-center text-sm text-muted">{copy.cameraHint}</p>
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
