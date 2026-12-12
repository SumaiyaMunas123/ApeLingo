import { useCallback, useMemo, useState, type ReactNode } from "react";
import { hasAcceptedCurrentTerms, recordTermsAcceptance } from "../lib/consent";
import { ConsentContext } from "./ConsentContext";

export function ConsentProvider({ children }: { children: ReactNode }) {
  const [accepted, setAccepted] = useState(hasAcceptedCurrentTerms);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const acceptTerms = useCallback(async () => {
    if (saving) return false;
    setSaving(true);
    setError(null);

    try {
      await recordTermsAcceptance();
      setAccepted(true);
      return true;
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not save your acceptance. Try again.",
      );
      return false;
    } finally {
      setSaving(false);
    }
  }, [saving]);

  const value = useMemo(
    () => ({ accepted, saving, error, acceptTerms }),
    [accepted, saving, error, acceptTerms],
  );

  return (
    <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>
  );
}
