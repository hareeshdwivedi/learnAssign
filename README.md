# PrepRoute Test Management

A production-quality React + TypeScript admin application for creating, managing, and publishing MCQ-based tests. Built for the PrepRoute assignment with full API integration against the staging backend.

## Features

- **Authentication** — Secure login with JWT token persistence
- **Dashboard** — View, search, and filter all tests by status and type
- **Test Builder** — Create and edit tests with subject, topics, sub-topics, and marking scheme
- **MCQ Questions** — Add, edit, and delete multiple-choice questions with four options
- **Preview & Publish** — Review the complete test and publish it live

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 19 + TypeScript |
| Build Tool | Vite 8 |
| Routing | React Router v7 |
| State Management | Zustand |
| API Client | Axios |
| Forms & Validation | React Hook Form + Zod |
| Styling | Tailwind CSS v4 |
| Icons | Lucide React |

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file (optional — defaults to staging API):

```env
VITE_API_BASE_URL=https://admin-moderator-backend-staging.up.railway.app/api
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

> **Note:** The Vite dev server proxies `/api` requests to the staging backend to avoid CORS issues during local development.

### Production Build

```bash
npm run build
npm run preview
```

## Test Credentials

| Field | Value |
|-------|-------|
| User ID | `vedant-admin` |
| Password | `vedant123` |

## Application Flow

```
Login → Dashboard → Create/Edit Test → Add Questions → Preview & Publish
```

### Pages

1. **Login** (`/login`) — Admin authentication
2. **Dashboard** (`/dashboard`) — All tests with filters and stats
3. **Test Form** (`/tests/new`, `/tests/:id/edit`) — Test details and marking scheme
4. **Questions** (`/tests/:id/questions`) — MCQ question management
5. **Preview** (`/tests/:id/preview`) — Review and publish test

## API Integration

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/login` | POST | Login with `userId` and `password` |
| `/tests` | GET | Fetch all tests |
| `/tests` | POST | Create a new test |
| `/tests/:id` | GET | Fetch test by ID |
| `/tests/:id` | PUT | Update test / publish |
| `/tests/:id` | DELETE | Delete test |
| `/subjects` | GET | List subjects |
| `/topics` | GET | List topics |
| `/sub-topics` | GET | List sub-topics |
| `/questions` | GET | List all questions |
| `/questions/:id` | GET | Fetch question |
| `/questions/:id` | PUT | Create/update question |
| `/questions/:id` | DELETE | Delete question |

## Project Structure

```
src/
├── api/           # Axios API modules
├── components/    # Reusable UI and layout components
├── pages/         # Route-level page components
├── store/         # Zustand stores (auth, test builder)
├── types/         # TypeScript interfaces
└── utils/         # Helpers, constants, formatting
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview production build |
| `npm run typecheck` | Run the TypeScript compiler with no emit |
| `npm run lint` | Lint all files with ESLint |
| `npm run lint:fix` | Lint and auto-fix where possible |
| `npm run format` | Format `src` with Prettier |
| `npm run format:check` | Verify formatting without writing |
| `npm run test` | Run the unit test suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with a coverage report |

## Testing

Unit tests use **Vitest** + **React Testing Library** (jsdom environment). Coverage
focuses on the pure logic and stores where regressions are most costly:

- `src/utils/format.test.ts` — taxonomy name ↔ ID resolution (incl. ambiguous names)
- `src/utils/testPayload.test.ts` — the shared update-payload builder
- `src/store/authStore.test.ts` — auth persistence and logout
- `src/api/client.test.ts` — API error-message extraction
- `src/components/ui/Button.test.tsx` — component behavior (loading/disabled/click)

```bash
npm run test
```

## Deployment

The app is a client-side SPA, so the host must rewrite unknown routes to
`index.html` (otherwise a hard refresh on `/dashboard` or `/tests/:id/edit`
returns 404). Config is included for common hosts:

- **Vercel** — `vercel.json`
- **Netlify** — `netlify.toml` and `public/_redirects`

Build command `npm run build`, output directory `dist`.

## Technical Decisions

- **Zustand over Redux** — the app's shared state is small (auth), so Zustand's
  minimal API avoids Redux boilerplate. Its `persist` middleware keeps the
  session across reloads.
- **React Hook Form + Zod** — uncontrolled inputs keep re-renders low, and a
  single Zod schema drives both TypeScript types and runtime validation.
- **Axios client with retry/refresh interceptors** — the staging backend is
  occasionally flaky, so idempotent requests retry with exponential backoff, and
  a `401` clears the session. Retries are restricted to safe methods so they can
  never create duplicate records.
- **Taxonomy name ↔ ID resolution** — the API returns subject/topic/sub-topic as
  display names on read but requires UUIDs on write, and names are not globally
  unique. Resolution is parent-scoped (topics by subject, sub-topics by topic) in
  `src/utils/format.ts`, with the write payload centralized in
  `src/utils/testPayload.ts`.
- **Error boundary** — a top-level boundary renders a recoverable fallback
  instead of a blank screen on unexpected runtime errors.
