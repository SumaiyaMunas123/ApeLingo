# අපේLingo (ApeLingo) — product requirements

**අපේ** is Sinhala for “our”. The app name is **අපේLingo**.

This file is the source of truth for v1. Build in numbered steps and **stop after each step**. Do not add maps, voice, or culture pages in v1.

---

## What the app does (in simple words)

A person sees a notice or instruction board (bus, shop, road, office). The text may be in **Sinhala** or **English**. They take a photo (or type the text). The app explains the meaning in **Tamil** and **English**.

Photo reading has two modes. **Read only** is the default: the photo is processed and sent to the AI provider, but never stored by ApeLingo. **Contribute** requires a separate user opt-in: the photo is stored in the private bucket for admin review.

If we already approved that board, we show a **Verified** answer. If not, an AI draft is shown as **Not verified yet**, and it waits in a queue until you (the admin) approve it.

---

## Who it is for

- Anyone in a public place who needs a clear meaning (no account required).
- You, as admin, who decide what becomes public.

---

## Stack (real services, no fake data)

| Piece | What it is | Why |
| --- | --- | --- |
| React + Vite + TypeScript | The web app in the browser | Fast local development, type-safe code |
| Tailwind CSS | Styling | Mobile-first layout without extra CSS files everywhere |
| Supabase Postgres | Database | Real tables, not JSON files |
| Supabase Auth | Optional email login | Keep history if the user wants it |
| Supabase Storage | Board photos | Images live in a bucket, not in the repo |
| Supabase Edge Functions | Server-side code | The **only** place that talks to the LLM. Secret keys stay here |
| Google Gemini API | Reads photo/text and drafts the meaning | Called only by a Supabase Edge Function; provider calls live behind one small wrapper so the provider can be changed in configuration |

### Accounts you must create (I cannot invent these)

1. **Supabase project** (created and connected for database migrations).
   The browser needs the project's **publishable** key in `VITE_SUPABASE_PUBLISHABLE_KEY` in local `.env.local`; it is safe for browser use when RLS is enabled.
   The **service role** key must never go in front-end code.

2. **Google Gemini API** with image input. You create the API key and add it to Supabase Edge Function secrets yourself. Never paste the key into chat or put it in a `VITE_` variable. The provider wrapper must keep provider-specific request/response code in one small file; a future provider switch should require changing configuration and that wrapper only.

The Supabase project, schema, client, and Step 4 Edge Functions exist. To run AI requests, configure the browser publishable key locally and `GEMINI_API_KEY` in Supabase Edge Function secrets, then complete the manual checks in `docs/TESTING.md`.

---

## Core feature (v1 only)

1. User types board text or chooses/takes a photo.
2. The browser resizes photos to at most 1280 pixels on the longest side and re-encodes them as JPEG, removing EXIF/GPS metadata.
3. An Edge Function validates and safety-checks every text input, enforces per-device limits, then searches verified boards: **exact match first**, then **fuzzy match**.
4. If a **verified** row matches → show it with a Verified badge.
5. If not → the configured vision model reads the photo if present and drafts meaning in Tamil and English. Show **Not verified yet** and send the text draft to the private pending queue. A short warning must say AI readings can be wrong and unverified results have not been checked by a person.
6. In **read only** mode, do not store the photo. In **contribute** mode, after a separate opt-in, use a short-lived signed upload URL to put the resized JPEG in the private bucket; associate its path with the pending board.
7. Search and questions may be Tamil or English. UI toggle: **Tamil / English**.

---

## Safety rules (must stay true)

- Nothing is public until **you** approve it on the admin page.
- No public comments. No user-to-user messaging.
- Users may send **suggestions** (corrections), **Helpful? Yes/No**, and private **reports** about a result. These are private admin queues.
- Every text input is checked **on the server** for bad words / unsafe content, then you still review manually.
- All browser writes go through Supabase Edge Functions. Do not grant direct browser inserts or updates on application tables. The functions validate input, enforce limits, and write with server credentials.
- Other names for the same place are shown as **“also called”**, never as correct/wrong or ranked.
- **Never show contributor names.**
- Reject or flag photos that look like they contain **faces** or **number plates**. Do not retain rejected photos. Model detection can make mistakes; report flags for manual review and do not claim perfect detection.
- Terms shown on first use, with a tick box. Store **terms version + timestamp** and ask again when the version changes.
- Every submission Edge Function must confirm a matching consent record for the device and current terms version. Browser storage is only for remembering the prompt; it is not proof of consent.
- Keep login optional. Anonymous use must work; optional email magic-link login keeps history.
- Add **Delete my data** for anonymous and logged-in users. The request is private and handled in the admin queue.
- **Row Level Security on every table.** Public can read only verified boards. Admin reads are gated by `app_metadata.role = 'admin'`. Browser writes are not allowed directly; Edge Functions perform writes. Admin Edge Functions must independently verify the caller's admin role before using service-role access.
- Rate-limit AI calls **per device** and set a **daily cap**.
- Every result has a **Report a problem** action; reports stay private until admin review.
- Every page has footer links to Terms, Privacy, How it works, and Contact. Terms and Privacy are short, plain-language drafts for owner review and must describe only behavior actually implemented.
- Read the public contact address from `VITE_CONTACT_EMAIL`. If it is unset or invalid, display “Contact coming soon”; do not invent an address.

---

## Data model (v1)

We keep the four core tables and add fields and private queues for matching, aliases, rate limits, reports, and data deletion. Pending boards **are not a separate table** — they are rows in `boards` with `status = 'pending'`. That is the review queue.

### `boards`

| Column | Type | Why |
| --- | --- | --- |
| `id` | uuid, PK | Stable id |
| `image_path` | text, nullable | Path in Storage (typed entries have no photo) |
| `photo_mode` | text | `read_only` by default, or `contribute` after explicit opt-in |
| `photo_consent_at` | timestamptz, nullable | When the user opted to store this contribution photo |
| `photo_publishable` | boolean, default `false` | Admin explicitly marks a safe contribution photo publishable when approving it |
| `text_original` | text | Text as on the board / as typed |
| `text_language` | text | `si` or `en` (what was on the board) |
| `meaning_ta` | text | Meaning in Tamil |
| `meaning_en` | text | Meaning in English |
| `spoken_name_ta` | text, nullable | How people say the place in Tamil |
| `spoken_name_en` | text, nullable | Same in English — added so English UI is not empty |
| `also_called` | text[], default `{}` | Other names. Display only as “also called”, never ranked |
| `area` | text, nullable | Area / neighbourhood, not a map |
| `status` | text | `pending` \| `verified` \| `rejected` |
| `source` | text | `photo` \| `typed` |
| `safety_flag` | text, nullable | e.g. `face`, `number_plate` — admin must look |
| `created_at` | timestamptz | When it was submitted |
| `user_id` | uuid, nullable | Auth user if they logged in |
| `device_id` | text | Anonymous device, for rate limit and consent |

**Not stored:** contributor display names.

**Matching (step 2/5):** we will use Postgres `pg_trgm` (trigram) for fuzzy search. That is a real database feature, not a fake search in the browser.

### `suggestions`

| Column | Type | Why |
| --- | --- | --- |
| `id` | uuid, PK | |
| `board_id` | uuid, FK → boards | Which board they are correcting |
| `text` | text | The suggestion |
| `status` | text | `pending` \| `approved` \| `rejected` |
| `created_at` | timestamptz | |
| `device_id` | text | So we can rate-limit; **not shown in the UI** |

Public never reads this table.

### `feedback`

| Column | Type | Why |
| --- | --- | --- |
| `id` | uuid, PK | |
| `board_id` | uuid, FK → boards | |
| `helpful` | boolean | Yes / No |
| `created_at` | timestamptz | |
| `device_id` | text | One vote per device per board (unique pair) |

Public never reads this table.

### `consents`

| Column | Type | Why |
| --- | --- | --- |
| `id` | uuid, PK | |
| `device_id` | text | Guest users |
| `user_id` | uuid, nullable | If they later log in |
| `terms_version` | text | e.g. `1.0` |
| `accepted_at` | timestamptz | Proof they ticked the box |

### Extra table we need: `ai_usage`

Your rules require a **daily AI cap per device**. That belongs in the database, not in the browser (the browser can be reset).

| Column | Type | Why |
| --- | --- | --- |
| `device_id` | text | Who called |
| `day` | date | Calendar day (UTC or project timezone — we pick one in step 2) |
| `call_count` | int | How many AI calls that day |
| primary key | (`device_id`, `day`) | One row per device per day |

The Edge Function increments this **before** calling the LLM.

### `reports`

Private reports about a result. Only the Edge Function may create them; only admins may read them. At minimum store `id`, `board_id`, a validated short `reason`, `status` (`pending`/`reviewed`/`resolved`), `created_at`, and `device_id`.

### `deletion_requests`

Private requests to delete a guest's device data or an account's data. Only the Edge Function may create them; only admins may read and process them. Store `id`, `device_id`, nullable `user_id`, `status` (`pending`/`processing`/`completed`), `created_at`, and nullable `completed_at`.

### Photo retention

- Read-only photos are never stored by ApeLingo, but are sent to Gemini for reading.
- Contribute photos are stored only in the private `board-images` bucket and are visible only to admins, including photos marked publishable.
- Keep a pending contribution's photo and extracted text until an admin reviews it. Delete a rejected contribution photo immediately.
- On approval, the admin must explicitly mark a contribution photo `publishable` only after confirming it contains no faces or number plates. Keep a publishable approved photo until someone requests deletion. This flag does not make the image public: the photo bucket remains private and admin-only.
- If an approved contribution is not marked publishable, delete its photo when approving it and keep only the text and meaning.

### Roles

- `anon` / `authenticated`: read **verified** boards only; no direct application-table writes.
- Edge Functions: validate requests and perform writes. Any function using service-role access for an admin action must verify `app_metadata.role = 'admin'` from the caller's verified JWT first.
- Admin reads are protected by RLS using `app_metadata.role = 'admin'` (set in Supabase, **not** in user-editable profile fields). Only admin operations may approve, edit, reject, or process private queues.

### Storage

- Bucket `board-images`, private.
- Public never lists or reads files. The Edge Function creates short-lived signed upload URLs only for opted-in contributions. No direct browser storage writes.
- The scheduled cleanup and rejection flow delete objects through Supabase Storage APIs, not by deleting Storage metadata rows directly.

---

## Pages and result content

- **Terms and Conditions:** first-use consent checkbox; store terms version and acceptance timestamp; re-ask after a version change.
- **Privacy Policy:** plainly explain stored photos/text, optional email, who can see data, the retention rules above, and that photos are sent to Gemini for reading. Mark as a draft for owner review.
- **How it works:** three simple steps and an explanation of Verified vs Not verified yet.
- **About / Contact:** contact email is configuration-driven; never invent it.
- **Footer:** Terms, Privacy, How it works, and Contact links on every page.
- **Result warning:** “AI readings can be wrong. Not-verified results are not checked by a person.”
- **Report a problem:** private report submission for each result; visible only in the admin queue.
- **Delete my data:** works for anonymous device data and logged-in account data via a private deletion-request queue.
- **Login:** optional Supabase email magic link. Anonymous mode remains fully usable.
- **Admin:** pending boards, suggestions, reports, and deletion requests. Read access is RLS-protected; admin write actions go through functions that verify the admin role.

---

## Design (v1)

Simple, calm, **mobile-first**. Only grey, white, near-black, and one red.

| Token | Value | Use |
| --- | --- | --- |
| Background | `#F4F4F5` | Page |
| Surface | `#FFFFFF` + 1px `#E4E4E7` | Cards |
| Text | `#18181B` | Main copy (high contrast) |
| Secondary text | `#71717A` | Hints |
| Primary red | `#C62828` | Main buttons, links, active tab |
| Primary hover | `#A31F1F` | Hover / press |
| Verified badge | `#18181B` bg, white text, check icon | |
| Not verified yet | Grey outline, no fill | |
| Errors | Red text **plus** an icon and a sentence (never colour alone) | |

**Fonts:** Inter (UI), Noto Sans Tamil, Noto Sans Sinhala.

**Home:** one large red camera / upload button.

**Result card:** original text, Tamil, English, badge. Large type, rounded corners, generous spacing.

**Mobile:** bottom navigation.

---

## Build order (stop after each step)

1. **Project scaffold + folder structure** — complete
2. **Database schema + RLS** — applied to the Supabase project, including private reports/deletion queues and revoked direct browser writes
3. **Terms, consent, Privacy, How it works, About/Contact, and footer** — draft legal copy for owner review; Contact reads `VITE_CONTACT_EMAIL` or displays “Contact coming soon”
4. **Photo/text input and Gemini Edge Function** — browser-side resize and EXIF removal; server-side consent, safety and rate checks; Gemini provider wrapper; read-only/contribute modes and signed uploads. Results remain unverified until Step 5 adds verified lookup; the owner must set the Gemini secret.
5. **Results, search, reports, suggestions, and feedback** — real loading/empty/error states and the unverified-result warning
6. **Admin review and retention** — protected approval/edit/reject queues; approval includes a `publishable` photo flag; keep pending photos and extracted text until review, delete photos not marked publishable at approval, and delete rejected photos immediately
7. **Optional magic-link login, history, and data deletion** — anonymous mode remains available
8. **Design polish and complete Tamil/English UI copy**

---

## Explicitly out of v1

Map, voice playback, culture pages, public comments, chat, ranking of place names, showing who uploaded a photo, and storing photos in read-only mode.
