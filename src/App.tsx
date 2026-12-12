import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { LanguageProvider } from "./context/LanguageContext";
import { getDeviceId } from "./lib/deviceId";
import { AdminPage } from "./pages/AdminPage";
import { HistoryPage } from "./pages/HistoryPage";
import { HomePage } from "./pages/HomePage";
import { SearchPage } from "./pages/SearchPage";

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
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
