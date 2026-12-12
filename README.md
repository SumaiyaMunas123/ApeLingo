# අපේLingo

Mobile-first web app: photograph a Sinhala or English notice board and read the meaning in Tamil and English.

Full product rules: [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md).

## Step 1: scaffold

Project scaffold: folders, design tokens, home screen, bottom navigation, and language toggle.

## Step 2: database schema and RLS

The database schema and Row Level Security policies are in `supabase/migrations/`.
The migrations create the boards, suggestions, feedback, consents, AI usage,
reports, and deletion-request tables; enable RLS; limit public reads to verified
boards; keep private queues admin-only; and create a private `board-images` bucket.
Browser writes are revoked. Edge Functions will validate and perform database writes;
photo contributions use server-created signed upload URLs. AI usage is counted by
device and UTC day with a service-role-only atomic counter function.

The migrations are applied to the configured Supabase project. The consent-only
`record-consent` Edge Function is deployed with JWT verification. Board-reading
features are not connected in the UI yet. Browser values belong in `.env.local`;
never put service-role or Gemini keys there.

## Step 3: consent and information pages

The app now requires first-use Terms acceptance. Acceptance is saved through the
`record-consent` Edge Function to the private `consents` table; the browser does not
write directly to Supabase tables. Terms and Privacy are clearly marked drafts and
describe which planned features are not active yet. The footer links to Terms,
Privacy, How it works, and About/Contact on every page.

Set `VITE_CONTACT_EMAIL` to a public address if you want to show it. When it is
missing or invalid, the Contact page displays “Contact coming soon”.

For details and manual checks, see [docs/TESTING.md](docs/TESTING.md).

## How to run

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

Use the phone layout: narrow the browser window, or open Chrome DevTools → device toolbar.

## Folder map (read this once)

```
apelingo/
  docs/REQUIREMENTS.md     Product rules and data model
  .env.example             Public Supabase keys (copy to .env.local)
  index.html               The HTML shell the browser loads first
  src/
    main.tsx               Starts React
    App.tsx                Routes (which page for which URL)
    index.css              Colours, fonts, Tailwind
    pages/                 One file per screen
    components/layout/     Header, bottom nav, page frame
    components/ui/         Small reusable pieces (button, card, badge)
    components/home/       Home-screen pieces
    context/               Language toggle state
    i18n/                  Tamil / English strings
    lib/                   Device ID and consent request helpers
    config/                App policy versions
    types/                 Shared TypeScript types
  supabase/                Database migrations and Edge Functions
```

## How to test the current build

Follow [docs/TESTING.md](docs/TESTING.md) for Step 3 click-through and security checks.
The photo/text reader, AI results, search, login, and real admin tools are not enabled
yet; do not use `/admin` for real administration.

## What is needed for later steps

1. The Supabase project and schema are ready; the browser is not connected yet.
2. Before Step 4, create a Google Gemini API key and add it to Supabase Edge Function secrets yourself. Never put it in `.env` or send it in chat.
3. Set `VITE_CONTACT_EMAIL` to a public contact address if you want it displayed. Until configured, the Contact page says “Contact coming soon”.
4. Approved contribution photos are retained only if an admin marks them publishable; those photos remain until deletion is requested. Other photos are deleted at approval.
