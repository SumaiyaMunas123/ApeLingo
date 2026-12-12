import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { t } from "../../i18n/strings";

const links = [
  { to: "/terms", id: "footerTerms" },
  { to: "/privacy", id: "footerPrivacy" },
  { to: "/how-it-works", id: "footerHowItWorks" },
  { to: "/contact", id: "footerContact" },
] as const;

const currentYear = new Date().getFullYear();

export function Footer() {
  const { lang } = useLanguage();
  const copy = t(lang);

  return (
    <footer className="border-t border-line px-4 py-5">
      <nav aria-label={copy.footerLabel}>
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
          {links.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                className="font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
              >
                {copy[link.id]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-4 text-center text-xs text-muted">
        © {currentYear} අපේLingo
      </p>
    </footer>
  );
}
