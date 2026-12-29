# PromptShelf

PromptShelf is a team prompt library built with React, TypeScript, Vite, Tailwind CSS, and shadcn/ui. It runs as a static SPA with browser-local persistence (`localStorage`) so it can be deployed directly to Vercel without an external database.

## Features

- **Authentication & roles:** Sign in (`/signin`) as a **Curator** or **Member**, with quick-fill account buttons on the login screen.
- **Prompt library (`/library`):** Search prompts by title, filter by tag, and view ratings, `Recommended` badges, and author-only `Private` prompts.
- **Interactive prompt runner (`/prompts/:id`):** Automatically turns `{curly_bracket}` placeholders into fill-in fields with a live output preview and one-click copy.
- **Ratings, comments & versions:** Rate prompts from 1 to 5 stars, post comments, and inspect earlier prompt versions on edit.
- **Create & edit prompts (`/prompts/new`, `/prompts/:id/edit`):** Manage prompt text, target model, comma-separated tags, and private visibility.
- **Team invitations (`/team`):** Curators can create member accounts and generate one-time `/set-password/:token` links.

## Default Accounts

All seeded accounts use the password `Welcome-2025` (also available as quick-fill buttons on `/signin`):

| Role | Email | Password |
| --- | --- | --- |
| Curator | `maya.chen@acme.example` | `Welcome-2025` |
| Member | `jordan.lee@acme.example` | `Welcome-2025` |
| Member | `priya.shah@acme.example` | `Welcome-2025` |
| Member | `tom.erikson@acme.example` | `Welcome-2025` |
| Member | `aisha.okafor@acme.example` | `Welcome-2025` |

## Local Development

```bash
npm install --legacy-peer-deps
npm run dev
```

Available scripts:

- `npm run dev` — Start the Vite dev server
- `npm run build` — Build the static app into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run ESLint

## Deploying to Vercel

`vercel.json` configures the project as a static Vite SPA:

- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Rewrite:** Routes all paths to `/index.html`

> **Note:** Because there is no backend database, sessions, prompts, ratings, comments, versions, and invited accounts are stored per browser in `localStorage`.
