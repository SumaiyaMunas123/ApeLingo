import { createContext } from "react";

export type ConsentContextValue = {
  accepted: boolean;
  saving: boolean;
  error: string | null;
  acceptTerms: () => Promise<boolean>;
};

export const ConsentContext = createContext<ConsentContextValue | null>(null);
