import { Card } from "../components/ui/Card";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../i18n/strings";

export function HistoryPage() {
  const { lang } = useLanguage();
  const copy = t(lang);

  return (
    <div className="space-y-4 pt-4">
      <h1 className="text-2xl font-semibold text-ink">{copy.historyTitle}</h1>
      <Card>
        <p className="text-base leading-relaxed text-muted">{copy.historyBody}</p>
      </Card>
    </div>
  );
}
