/**
 * Supabase browser client — Step 2.
 *
 * We do not connect here yet because that needs YOUR project URL and anon key.
 * Copy `.env.example` to `.env` after you create the project.
 *
 * Rules that will stay true:
 * - Only the public anon key in the front end.
 * - LLM keys only in Edge Functions.
 * - RLS decides what rows the browser can see.
 */

export function getSupabaseBrowserClient(): never {
  throw new Error(
    "Supabase is not wired yet. Create a project, then we do Step 2 (schema + RLS).",
  );
}
