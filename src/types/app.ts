/**
 * Shared types for the whole app.
 * Database-shaped types (Board row, etc.) will be added in Step 2
 * from the real Supabase schema — we do not invent fake board data here.
 */

/** UI language only. Board language (si/en) is a separate idea. */
export type UiLanguage = "en" | "ta";

/** Bottom navigation destinations that exist as screens today. */
export type NavId = "home" | "search" | "history";
