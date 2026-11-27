# cash_cash

Client-side Next.js application for browsing and ordering decoration themes for graduations, weddings, births, birthdays, and corporate events.

## Stack

- Next.js 16 (App Router, Turbopack, Cache Components)
- React 19 + TypeScript
- Tailwind CSS 4
- Zustand, TanStack Query, Axios
- React Hook Form + Zod
- Sonner (notifications), Lucide (icons)

## Getting started

```bash
npm install
```

Create your local environment file and set the backend URL:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_API_URL=https://your-backend.example.com/api
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start the dev server     |
| `npm run build` | Production build         |
| `npm run start` | Start the production app |
| `npm run lint`  | Run ESLint               |

## Routes

| Route            | Page                     |
| ---------------- | ------------------------ |
| `/`              | Landing page             |
| `/login`         | Sign in                  |
| `/register`      | Create an account        |
| `/home`          | Theme catalog            |
| `/themes/[id]`   | Theme details            |
| `/cart`          | Cart                     |
| `/pay`           | Checkout                 |
| `/show`          | Orders                   |
| `/profile`       | Profile                  |
| `/profile/edit`  | Edit profile             |
| `/opinion`       | Feedback / complaints    |

Route groups: `src/app/(public)`, `src/app/(auth)`, and `src/app/(main)`.

## Project structure

```text
src/
├── app/            # Routes, layouts, global styles, providers
├── features/       # Feature modules (api, components, hooks, schemas)
└── shared/         # Shared components, lib, and types
docs/               # Product spec, architecture, and conventions
```

## Notes

- Local fonts live in `public/fonts` (Nizar Cocon Kurdish, TTF/OTF). Convert them to WOFF2 later for smaller downloads.
- All API calls should go through `src/shared/lib/api-client.ts`.
- Use Sonner's `toast` for feedback; do not use `window.alert/confirm/prompt`.
