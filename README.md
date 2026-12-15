# The Centennial Game Lab (Next.js)

A calm, tablet-first digital learning lab for preschool children (ages 2–6), used in short teacher-led sessions in English and Hindi. This is the **Next.js (App Router)** version of the project; it was previously a Vite + TanStack Start app built in Lovable. The UI, game engine, i18n and Supabase schema are unchanged.

## Getting started

```bash
npm install
cp .env.example .env.local     # then fill in the values
npm run dev                    # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js dev server / production build / serve the build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (`eslint-config-next`) |
| `npm test` | Vitest (game engine, PIN, play session, routing) |

### Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | browser + server | Supabase project URL and publishable key (the old `VITE_SUPABASE_*` values) |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | Needed by Server Actions: invite/disable teachers, adult-PIN check, demo seed. Find it in Supabase → Project Settings → API |
| `ENABLE_DEMO_SEED` | server only | `true` lets the sign-in page create the demo accounts below. **Leave unset in production** |
| `DEMO_SEED_PASSWORD` | server only | Optional override for the demo accounts' password |
| `DATABASE_URL` | tooling | Postgres URL for `drizzle-kit` (was `LOVABLE_DB_MIGRATION_URL`) |

## What changed from the TanStack Start version

| Before | Now |
| --- | --- |
| `src/routes/*.tsx` (file routes) | `src/app/{page,play,teacher,owner}/page.tsx` + `layout.tsx`, `not-found.tsx`, `error.tsx` |
| `createServerFn` in `teachers.functions.ts` | Server Actions in `src/lib/teachers.actions.ts`; `teachers.functions.ts` is a thin client wrapper that attaches the Supabase session token |
| `requireSupabaseAuth` middleware | `requireSupabaseUser()` in `src/integrations/supabase/server.ts` (verifies the token with `getClaims`) |
| `useNavigate` from TanStack Router | `src/hooks/use-navigate.ts` (wraps `next/navigation`, same call shape) |
| `vite-plugin-pwa` | hand-written `public/sw.js` + `src/app/manifest.ts`, registered by `src/lib/offline.ts` |
| Tailwind via `@tailwindcss/vite` | Tailwind v4 via `@tailwindcss/postcss` (`src/app/globals.css`) |
| Lovable error reporting, SSR error wrapper, preview auth broker | removed (not needed outside Lovable) |
| `@tanstack/react-query` provider | removed (nothing used it) |

`supabase/` and `drizzle/` (schema + migrations) are copied over untouched. `README.original.md` is the previous README.

## Demo accounts

All demo accounts are seeded automatically on first load and use the password **`WonderLab#2026!`** (chosen to satisfy Lovable Cloud's leaked-password protection):

- **Owner:** `owner@wonderworld.demo` (Priya Sharma) — full school dashboard, teachers, students, classes, games, weekly assignments, devices, routine checklists, reports, and settings.
- **Teacher 1:** `teacher@wonderworld.demo` (Asha Verma) — assigned to *Toddler Group* and *Nursery A*.
- **Teacher 2:** `meera@wonderworld.demo` (Meera Nair) — assigned to *KG-1 Blue*.

Children never log in. An adult starts every session and protects exiting Child Mode with a 4-digit adult PIN (teacher's PIN or owner's PIN).

## How to add a new game without changing code

The library includes **64 bilingual learning games** across 9 worlds and 5 development domains (Physical, Cognitive, Language, Social-emotional, Creative and sensory), powered by 13 reusable touch templates (including tracing, drag-and-sort, memory, puzzles, colouring, sound pads, and story adventures).

Owners can create, edit, duplicate, upload custom cover/item pictures or voice clips, preview in Child Mode, and approve/publish games directly from **Owner → Games → New game** (no code changes needed). Owners can also mark games for the **Offline pack**, configure English/Hindi voices and gentle volume limits in **Owner → Settings**, and view **Development-domain practice** coverage in **Owner → Reports**.

Every game in the `games` table also stores a `config` JSONB column. To add a new bilingual choice-based activity directly via data, insert a row into `games` with `status = 'draft'` (for owner review and approval) and a `config` object following this shape:

```json
{
  "version": 1,
  "tasks": [
    {
      "id": "task-1",
      "prompt": { "en": "Which one grows in a garden?", "hi": "बगीचे में क्या उगता है?" },
      "hint": { "en": "Look for the green plant.", "hi": "हरे पौधे को ढूँढो।" },
      "success": { "en": "You found the plant!", "hi": "तुमने पौधा ढूँढ लिया!" },
      "picture": "🌱",
      "skillTag": "early-science",
      "choices": [
        { "id": "plant", "label": { "en": "Plant", "hi": "पौधा" }, "emoji": "🌿", "correct": true },
        { "id": "car", "label": { "en": "Car", "hi": "गाड़ी" }, "emoji": "🚗", "correct": false },
        { "id": "shoe", "label": { "en": "Shoe", "hi": "जूता" }, "emoji": "👟", "correct": false }
      ]
    }
  ]
}
```

Once inserted, open **Owner → Games**, click **Preview** to test it in Child Mode, and click **Approve & Publish** to make it available to teachers.
