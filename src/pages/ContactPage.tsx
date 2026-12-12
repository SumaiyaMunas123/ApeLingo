import { Card } from "../components/ui/Card";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../i18n/strings";

function getContactEmail() {
  const email = import.meta.env.VITE_CONTACT_EMAIL?.trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

export function ContactPage() {
  const { lang } = useLanguage();
  const copy = t(lang);
  const email = getContactEmail();

  return (
    <article className="space-y-4 pt-4">
      <h1 className="text-2xl font-semibold text-ink">{copy.contactTitle}</h1>
      <Card>
        <h2 className="text-lg font-semibold text-ink">{copy.aboutHeading}</h2>
        <p className="mt-2 text-base leading-relaxed text-muted">
          {copy.aboutBody}
        </p>
      </Card>
      <Card>
        <h2 className="text-lg font-semibold text-ink">{copy.contactHeading}</h2>
        {email ? (
          <a
            href={`mailto:${email}`}
            className="mt-2 inline-block break-all text-base font-medium text-brand underline underline-offset-4"
          >
            {email}
          </a>
        ) : (
          <p className="mt-2 text-base leading-relaxed text-muted">
            {copy.contactComingSoon}
          </p>
        )}
      </Card>
    </article>
  );
}
