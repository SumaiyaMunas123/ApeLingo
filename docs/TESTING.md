# Manual testing checklist

## Before testing locally

- Copy `.env.example` to `.env.local` (do not commit it).
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from the Supabase project's API Keys settings. Never use a secret or service-role key in a `VITE_` variable.
- `VITE_CONTACT_EMAIL` is optional. Set it only to an address that is okay to show publicly.
- Run `npm install`, then `npm run dev`.

## Step 3 — consent, information pages, and footer

### What to click and what to expect

- Clear the browser's local storage key `apelingo-terms-version`, then reload `/`.
- The app should show the Terms page first, marked **DRAFT — for owner review**. Read the text and follow the Privacy link before accepting.
- Leave the checkbox unticked. The accept button should be disabled.
- Tick the checkbox and accept. The app should save acceptance and continue to Home. Reloading should not ask again for Terms version `1.2`.
- In browser developer tools, change `apelingo-terms-version` to an older value, then reload. The app should ask for acceptance again.
- When changing the Terms text, update `TERMS_VERSION` in `src/config/legal.ts`, `supabase/functions/record-consent/index.ts`, and `supabase/functions/_shared/security.ts`; redeploy `record-consent`, `create-board-upload`, and `read-board`. Submission functions must verify the server-side consent record; the browser's local-storage value is not proof.
- Use the footer on Home, Search, History, Terms, Privacy, How it works, and Contact. Each link should open the matching page.
- Terms and Privacy should be marked as drafts. They must accurately describe active AI reading and private pending contributions, unavailable verified lookup/admin review/login/deletion features, and the decided photo retention rules.
- With `VITE_CONTACT_EMAIL` missing or invalid, Contact should show **Contact coming soon**. With a real address configured in `.env.local` and Vite restarted, it should show a `mailto:` link.
- Switch Tamil / English. Page headings, consent controls, and footer labels should change language.
- If Supabase settings are absent or the `record-consent` function is unavailable, acceptance must fail visibly and offer a retry; the app must not silently mark Terms accepted.

### Security checks

- In Supabase, confirm a consent row was created in `public.consents` with `terms_version = '1.2'` and a server-generated `accepted_at`.
- As `anon` and `authenticated`, confirm direct `INSERT`, `UPDATE`, and `DELETE` on `public.consents` are denied. Consent records are written only by the Edge Function.
- Confirm every app table has RLS enabled and public users cannot read pending boards or private queues.
- `/admin` is still only a placeholder until Step 6. Do not use it for real admin work; protected admin actions and routes are not delivered in Step 3.

## Step 4 — photo/text input and AI reading

### Before testing

- Deploy the `create-board-upload` and `read-board` Edge Functions and apply the Step 4 migration.
- Add `GEMINI_API_KEY` as a Supabase Edge Function secret. Never put it in `.env.local`, a `VITE_` variable, the browser bundle, or chat.
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local`, then restart Vite.
- Accept the current draft Terms version `1.2`.

### What to click and what to expect

- Type a real Sinhala or English public notice and choose **Read this notice**. The app should show loading, then extracted text and Tamil/English meanings, or a clear error if configuration/networking fails.
- Read-only text and photo submissions should not create a board row or a stored photo.
- Choose **Contribute** for typed text. The function should save a pending board; the browser must not be able to read it.
- Choose a JPEG, PNG, or WebP photo. The browser should resize/re-encode it as JPEG (which removes EXIF metadata) and reject files it cannot prepare or compress below 3 MB.
- A read-only photo should be sent to Gemini but not stored in `board-images`.
- For a contribution photo, the app must require separate photo-storage consent, upload using a signed URL, and create a pending board. The photo stays private and pending photo/text stay until admin review.
- Submit an unsafe text input and confirm the server rejects it. A face or vehicle plate detected by the model must set a safety flag; never treat model detection as a substitute for the admin's publishable-photo check.
- Repeat a reading immediately; it should be rate-limited. Confirm the per-device cap is 10 readings per UTC day and the cooldown is 10 seconds.
- Results are not matched against verified boards in this step. Treat every displayed AI result as unverified until Step 5 is complete.

### Security checks

- Confirm `board_uploads` has RLS enabled and `anon`/`authenticated` cannot read or write it.
- Confirm public users cannot directly insert boards or upload/read `board-images` objects.
- Confirm a pending board and its image cannot be read publicly; only verified boards are publicly readable.
- Inspect the browser bundle/network requests: no Gemini key or service-role key may appear. Only the Supabase publishable key may be sent by the browser.
- Confirm read-only photos do not leave a stored object, while a contributed photo uses a single-use receipt and an expiring signed upload.

## Current known limitations

- AI reading requires the Step 4 Edge Functions to be deployed and `GEMINI_API_KEY` configured. Verified lookup/results are Step 5; admin review is Step 6. Until admin review exists, contributions can remain private and pending.
- Feedback, reports, optional login, and data deletion are not enabled yet.
- The checked-in template leaves the Contact email blank. Configure it locally only if it is intended to be public.
- The Privacy draft says pending photo and extracted text are kept until admin review; approved board-text retention still needs an owner decision before contributions can be approved.
