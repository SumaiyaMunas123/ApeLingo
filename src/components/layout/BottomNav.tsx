import { NavLink } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { t } from "../../i18n/strings";

const items = [
  { id: "home", to: "/", icon: HomeIcon },
  { id: "search", to: "/search", icon: SearchIcon },
  { id: "history", to: "/history", icon: HistoryIcon },
] as const;

/**
 * Mobile bottom navigation. Active tab uses the brand red.
 * Admin is intentionally not here — it will be a hidden URL in Step 6.
 */
export function BottomNav() {
  const { lang } = useLanguage();
  const copy = t(lang);

  const labels = {
    home: copy.navHome,
    search: copy.navSearch,
    history: copy.navHistory,
  };

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
      aria-label="Main"
    >
      <ul className="mx-auto flex max-w-lg">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.id} className="flex-1">
              <NavLink
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  [
                    "flex flex-col items-center gap-1 py-3 text-xs font-medium",
                    isActive ? "text-brand" : "text-muted",
                  ].join(" ")
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon active={isActive} />
                    {labels[item.id]}
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-8.5Z"
        stroke={active ? "#C62828" : "#71717A"}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SearchIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="11"
        cy="11"
        r="6.5"
        stroke={active ? "#C62828" : "#71717A"}
        strokeWidth="1.8"
      />
      <path
        d="m16 16 4 4"
        stroke={active ? "#C62828" : "#71717A"}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HistoryIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="8"
        stroke={active ? "#C62828" : "#71717A"}
        strokeWidth="1.8"
      />
      <path
        d="M12 8v4.5l3 2"
        stroke={active ? "#C62828" : "#71717A"}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
