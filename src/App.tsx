import { useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { ConsentProvider } from "./context/ConsentProvider";
import { LanguageProvider } from "./context/LanguageContext";
import { useConsent } from "./context/useConsent";
import { getDeviceId } from "./lib/deviceId";
import { AdminPage } from "./pages/AdminPage";
import { ContactPage } from "./pages/ContactPage";
import { HowItWorksPage } from "./pages/HowItWorksPage";
import { HistoryPage } from "./pages/HistoryPage";
import { HomePage } from "./pages/HomePage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { SearchPage } from "./pages/SearchPage";
import { TermsPage } from "./pages/TermsPage";

const publicInformationPaths = new Set([
  "/terms",
  "/privacy",
  "/how-it-works",
  "/contact",
]);

/**
 * App.tsx = the map of screens.
 * Each Route is one URL. AppShell wraps them with header + bottom nav.
 */
function App() {
  // Create the anonymous device id once so later steps can send it to Supabase.
  useEffect(() => {
    getDeviceId();
  }, []);

  return (
    <LanguageProvider>
      <ConsentProvider>
        <BrowserRouter>
          <AppShell>
            <AppRoutes />
          </AppShell>
        </BrowserRouter>
      </ConsentProvider>
    </LanguageProvider>
  );
}

function AppRoutes() {
  const { accepted } = useConsent();
  const location = useLocation();

  if (
    !accepted &&
    location.pathname !== "/terms" &&
    !publicInformationPaths.has(location.pathname)
  ) {
    return <Navigate to="/terms" replace />;
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/how-it-works" element={<HowItWorksPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
