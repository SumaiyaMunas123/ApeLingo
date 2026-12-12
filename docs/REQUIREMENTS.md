# අපේLingo (ApeLingo) — product requirements

**අපේ** is Sinhala for “our”. The app name is **අපේLingo**.

This file is the source of truth for v1. We build in numbered steps and **stop after each step**. Do not add maps, voice, or culture pages in v1.

---

## What the app does (in simple words)

A person sees a notice or instruction board (bus, shop, road, office). The text may be in **Sinhala** or **English**. They take a photo (or type the text). The app explains the meaning in **Tamil** and **English**.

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
| LLM with image input | Reads the photo | We do **not** invent OCR locally. You will need an API key (see below) |

### Accounts you must create (I cannot invent these)

1. **Supabase project** (free tier is enough to start)  
   You will give me the project URL and the **anon / publishable** key (safe for the browser).  
   The **service role** key must never go in front-end code.

2. **LLM API with vision** (image + text in, Tamil + English meaning out)  
   Realistic options: OpenAI (`gpt-4o` or similar) or Google Gemini.  
   You create the key. We store it as an Edge Function **secret**, never in `VITE_` env vars.

Until those exist, the UI can run locally, but upload/AI and database will not work. That is expected.

---

## Core feature (v1 only)

1. User uploads or photographs a board, **or** types its text.
2. An Edge Function:
   - reads text from the image (if a photo was sent),
   - searches the `boards` table: **exact match first**, then **fuzzy match**.
3. If a **verified** row matches → show it with a Verified badge.
4. If not → LLM writes meaning in Tamil and English → show **Not verified yet** → insert a **pending** row (queue).
5. Search and questions may be Tamil or English. UI toggle: **Tamil / English**.

---

## Safety rules (must stay true)

- Nothing is public until **you** approve it on the admin page.
- No public comments. No user-to-user messaging.
- Users may send **suggestions** (corrections) and **Helpful? Yes/No**. Those rows stay private until approved.
- Every text input is checked **on the server** for bad words / unsafe content, then you still review manually.
- Other names for the same place are shown as **“also called”**, never as correct/wrong or ranked.
- **Never show contributor names.**
- Reject or flag photos that look like they contain **faces** or **number plates** (the Edge Function asks the model to flag this; you still review).
- Terms shown on first use, with a tick box. Store **terms version + timestamp**.
- No login required. Optional email login for history.
- **Row Level Security on every table.** Public can **read only verified** rows. Anyone may **insert**, but `status` is forced to `pending`. Only the **admin** role can approve, edit, or reject.
- Rate-limit AI calls **per device** and set a **daily cap**.

---

## Data model (v1)

We keep your four tables and add a few fields so matching, aliases, and rate limits work in real Postgres. Pending boards **are not a separate table** — they are rows in `boards` with `status = 'pending'`. That is the queue.

### `boards`

| Column | Type | Why |
| --- | --- | --- |
| `id` | uuid, PK | Stable id |
| `image_path` | text, nullable | Path in Storage (typed entries have no photo) |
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

### Roles

- `anon` / `authenticated`: insert pending rows; read **verified** boards only.
- Admin: `app_metadata.role = 'admin'` (this is set in Supabase, **not** in user-editable profile fields). Only this role can update status to verified/rejected.

### Storage

- Bucket `board-images`, private.
- Public never lists files. The Edge Function or a signed URL is used after checks.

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

1. **Project scaffold + folder structure** ← we are here
2. Database schema + RLS policies (needs your Supabase project)
3. Terms and consent screen
4. Upload + AI reading (Edge Function; needs LLM key)
5. Results screen + verified lookup
6. Admin page: approve / edit / reject
7. Optional login + history
8. Design polish + full Tamil/English UI copy

---

## Explicitly out of v1

Map, voice playback, culture pages, public comments, chat, ranking of place names, showing who uploaded a photo.
