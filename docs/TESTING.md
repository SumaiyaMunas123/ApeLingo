# Manual testing checklist

## Before testing locally

- Copy `.env.example` to `.env.local` (do not commit it).
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase project's API settings.
- `VITE_CONTACT_EMAIL` is optional. Set it only to an address that is okay to show publicly.
- Run `npm install`, then `npm run dev`.

## Step 3 — consent, information pages, and footer

### What to click and what to expect

- Clear the browser's local storage key `apelingo-terms-version`, then reload `/`.
- The app should show the Terms page first, marked **DRAFT — for owner review**. Read the text and follow the Privacy link before accepting.
- Leave the checkbox unticked. The accept button should be disabled.
- Tick the checkbox and accept. The app should save acceptance and continue to Home. Reloading should not ask again for Terms version `1.0`.
- In browser developer tools, change `apelingo-terms-version` to an older value, then reload. The app should ask for acceptance again.
- When changing the Terms text, update `TERMS_VERSION` in `src/config/legal.ts` and `supabase/functions/record-consent/index.ts`, then redeploy the function. Future submission functions must verify the server-side consent record; the browser's local-storage value is not proof.
- Use the footer on Home, Search, History, Terms, Privacy, How it works, and Contact. Each link should open the matching page.
- Terms and Privacy should be marked as drafts. Privacy must describe the current inactive submission/login/deletion features and the decided photo retention rules.
- With `VITE_CONTACT_EMAIL` missing or invalid, Contact should show **Contact coming soon**. With a real address configured in `.env.local` and Vite restarted, it should show a `mailto:` link.
- Switch Tamil / English. Page headings, consent controls, and footer labels should change language.
- If Supabase settings are absent or the `record-consent` function is unavailable, acceptance must fail visibly and offer a retry; the app must not silently mark Terms accepted.

### Security checks

- In Supabase, confirm a consent row was created in `public.consents` with `terms_version = '1.0'` and a server-generated `accepted_at`.
- As `anon` and `authenticated`, confirm direct `INSERT`, `UPDATE`, and `DELETE` on `public.consents` are denied. Consent records are written only by the Edge Function.
- Confirm every app table has RLS enabled and public users cannot read pending boards or private queues.
- `/admin` is still only a placeholder until Step 6. Do not use it for real admin work; protected admin actions and routes are not delivered in Step 3.

## Current known limitations

- Photo/text submission, AI reading, results, feedback, reports, login, and data deletion are not enabled yet.
- The Contact email is intentionally unset until the owner configures it.
- The Privacy draft notes that retention for board text still needs an owner decision before submissions launch.
