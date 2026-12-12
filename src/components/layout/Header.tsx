import { useLanguage } from "../../context/LanguageContext";
import { t } from "../../i18n/strings";

/**
 * Top bar: Sinhala "අපේ" stays in Sinhala in both UI languages.
 * The toggle only changes the rest of the interface.
 */
export function Header() {
  const { lang, setLang } = useLanguage();
  const copy = t(lang);

  return (
    <header className="flex items-center justify-between gap-3 px-4 pt-4 pb-2">
      <p className="text-xl font-semibold tracking-tight text-ink">
        <span lang="si">{copy.appNameApe}</span>
        <span>{copy.appNameRest}</span>
      </p>

      <div
        className="flex rounded-full border border-line bg-surface p-0.5"
        role="group"
        aria-label={copy.language}
      >
        <LangButton
          active={lang === "ta"}
          onClick={() => setLang("ta")}
          label={copy.langTa}
        />
        <LangButton
          active={lang === "en"}
          onClick={() => setLang("en")}
          label={copy.langEn}
        />
      </div>
    </header>
  );
}

function LangButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "rounded-full bg-brand px-3 py-1.5 text-sm font-medium text-white"
          : "rounded-full px-3 py-1.5 text-sm font-medium text-muted hover:text-ink"
      }
    >
      {label}
    </button>
  );
}
