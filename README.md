# Blackstone FormFill Assist

Mobile-first PWA for Blackstone Elevators field executives to digitize the paper
Site Specification Form. Built for tablets, designed for one admin + up to ten
sales executives.

**Stack:** React 19 · Vite 8 · TypeScript · Tailwind 3 · Supabase (Postgres +
Auth + Realtime) · PWA (offline-ready)

---

## Phase status

| Phase | Status |
|---|---|
| **1 — Foundation** (scaffold, auth, PIN lock, app shell, SQL schema) | ✅ done |
| 2 — Dynamic form renderer + draft autosave + PIN-code autofill | next |
| 3 — Admin inbox + quote response | pending |
| 4 — Realtime status badges | pending |
| 5 — Admin form editor | pending |
| 6 — Offline-first with sync | pending |

---

## First-time setup

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**.
2. Region: **South Asia (Mumbai)** — lowest latency to Chennai.
3. Pick a strong database password (save it in your password manager).
4. Wait ~1 minute for provisioning.

### 2. Run the SQL migrations

In the Supabase dashboard → **SQL editor** → **+ New query**.
Run these two files in order:

1. `supabase/migrations/0001_init.sql` — tables, RLS, triggers
2. `supabase/migrations/0002_seed_form_fields.sql` — all 27 paper-form fields

### 3. Create the admin account

Supabase dashboard → **Authentication** → **Users** → **Add user** →
**Create new user**. Use your real email + a strong password.

Then promote that user to admin in the SQL editor:

```sql
update public.profiles
set role = 'admin', full_name = 'Your Name'
where email = 'your-email@example.com';
```

### 4. Create executive accounts (later, from the admin UI)

For now, create them the same way: Authentication → Users → Add user. They will
sign in once on each tablet and set a PIN; after that, they only enter the PIN.

### 5. Wire credentials to the app

```bash
cp .env.example .env.local
```

Edit `.env.local` and paste from **Supabase → Project Settings → API**:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-PUBLIC-ANON-KEY
```

### 6. Run the dev server

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`) on your laptop or
any device on the same network — the dev server is configured to listen on
`0.0.0.0`, so a tablet on the same Wi-Fi can hit it at
`http://<your-ip>:5173`.

---

## Auth flow

| Step | What happens |
|---|---|
| **First open on a tablet** | User signs in with email + password (one time only). |
| **Set PIN** | User picks a 4-digit PIN. It's hashed (PBKDF2 / 120k iters / per-user salt) and stored locally. |
| **Every subsequent open** | App boots → user taps in their PIN → in. The Supabase session refreshes silently in the background and stays valid for a year. |
| **Sign out** | Clears the PIN and the session — used when handing the tablet to someone else. |

The PIN is *not* the auth credential — it just unlocks the locally stored
Supabase session. Even if a stolen tablet has the session blob, the attacker
needs the PIN to open the app UI, and to bypass the PIN they'd need to defeat
PBKDF2.

---

## Project structure

```
src/
├── App.tsx                  Provider tree + router
├── router.tsx               Auth-aware routing (boots → login → set-pin → unlock → app)
├── main.tsx
├── index.css                Tailwind + base styles
├── lib/
│   ├── supabase.ts          Typed Supabase client
│   ├── auth.tsx             AuthProvider + useAuth hook
│   ├── pin.ts               PBKDF2 PIN hash / verify (Web Crypto)
│   ├── status.ts            Submission status enum + badge colors
│   ├── cn.ts                clsx + tailwind-merge helper
│   └── db/types.ts          DB row types matching the Supabase schema
├── components/
│   ├── Brand.tsx            Wordmark
│   ├── PinPad.tsx           4-digit PIN entry pad
│   ├── Shell.tsx            App shell — sticky header + bottom nav
│   └── ui/                  Button, Card, Input, Textarea, StatusBadge
└── pages/
    ├── Boot.tsx             Splash while session is being checked
    ├── Login.tsx            Email + password
    ├── SetPin.tsx           First-time PIN setup
    ├── Unlock.tsx           PIN entry on subsequent launches
    ├── Unconfigured.tsx     Helpful screen when env vars are missing
    ├── exec/                Executive (field) screens
    └── admin/               Admin screens

supabase/
└── migrations/              Run these in Supabase SQL editor, in order
```

---

## Commands

```bash
npm run dev        # vite dev server
npm run build      # tsc -b + vite build → dist/
npm run preview    # serve the production build locally
npm run lint       # eslint
```
