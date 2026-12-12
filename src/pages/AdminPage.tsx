import { Card } from "../components/ui/Card";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../i18n/strings";

/**
 * Placeholder only. Real admin (approve / edit / reject) is Step 6.
 * It will sit behind the admin role in Supabase — not a hidden button.
 */
export function AdminPage() {
  const { lang } = useLanguage();
  const copy = t(lang);

  return (
    <div className="space-y-4 pt-4">
      <h1 className="text-2xl font-semibold text-ink">{copy.adminTitle}</h1>
      <Card>
        <p className="text-base leading-relaxed text-muted">{copy.adminBody}</p>
      </Card>
    </div>
  );
}
