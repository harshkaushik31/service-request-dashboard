# Service Desk: Service Request Dashboard

[![CI](https://github.com/harshkaushik31/service-request-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/harshkaushik31/service-request-dashboard/actions/workflows/ci.yml)

A mobile-first dashboard where employees view their assigned service requests, search and filter them, open the details and update their status.

Built with **Next.js 15 (App Router), React 19, TypeScript and Tailwind CSS v4**, with a neo-brutalist, bento-grid design. It's tested with **Vitest**, **React Testing Library** and **Playwright**, and every push is checked by **GitHub Actions**.

![Dashboard](/public/dashboard.png)
![Details](/public/details.png)
![Mobile](/public/mobile-sc.png)
![Mobile](/public/mobile-sc-ii.png)

---

## Getting started

**Requirements:** Node.js 20 or newer, and npm.

```bash
git clone <this-repo-url>
cd service-request-dashboard
npm install
npm run dev
```

Open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm test` | Run the automated tests once |
| `npm run test:watch` | Run the tests in watch mode |
| `npm run test:e2e` | End-to-end tests in a real browser (builds and starts the app on port 3100 first). One-time setup: `npx playwright install chromium` |
| `npm run typecheck` | Type-check with `tsc` |
| `npm run lint` | Lint with ESLint |
| `npm run build && npm run start` | Production build. Use this to try installing the PWA |

No environment variables or external services are needed. The API is mocked inside the app.

### Trying the error and slow-network states
There's a **Network simulator (demo)** panel at the bottom of every page. It makes the mock API **slow** (3–6 s) or makes loading, updates or everything **fail**. It works by sending `x-sim-latency` / `x-sim-fail` headers that the mock API reads. The setting is saved in `localStorage`, and an "active" pill shows while it's switched on.

To test offline behaviour, use DevTools → Network → **Offline**.

---

## Assumptions

- **There's no starter repo**, as agreed. I built the app from scratch and **reproduced the described stale-filter bug in an early commit before fixing it**, so the problem and the fix can both be seen in the history (see [Task 3](#task-3-the-stale-filter-issue)).
- **Mock API:** Next.js route handlers backed by an in-memory store seeded with 15 requests. **Data resets when the server restarts.**
- **Logged-in employee:** a fixed mock user, **Alex** (`src/lib/config.ts`). Twelve requests are Alex's; three belong to other people so you can see that only your own requests are shown.
- **Filtering happens on the server** (query parameters), as it would with a real paginated API.
- A **status change is only shown once the server confirms it**. The UI is deliberately not optimistic (see [Task 2](#task-2-status-updates)).

---

## How the code is organised

```
.github/workflows/ci.yml        # CI: type-check, lint, tests, build, end-to-end tests
e2e/                            # Playwright end-to-end tests (real browser)
playwright.config.ts            # Builds and starts the app on port 3100 for e2e
src/
├── app/                        # Next.js App Router: pages + API routes
│   ├── page.tsx                # Dashboard page
│   ├── requests/[id]/page.tsx  # Request details page
│   ├── api/requests/           # Mock REST API (GET list, GET one, PATCH status)
│   ├── manifest.ts             # PWA manifest
│   ├── icon.tsx, apple-icon.tsx, icons/[size]/  # App icons generated with next/og
│   └── layout.tsx              # Header, offline banner, simulator footer
├── components/                 # UI components (presentational + small containers)
│   ├── dashboard.tsx           # List screen: wires filters + data + states
│   ├── workload-bento.tsx      # Bento grid: workload counts that double as status filters
│   ├── filter-bar.tsx          # Search (debounced), priority select
│   ├── request-details.tsx     # Details screen
│   ├── status-updater.tsx      # Status change UI with feedback
│   ├── states.tsx              # Shared loading / empty / error / slow states
│   └── …                       # Badges, card, back link, offline banner, simulator
├── hooks/                      # All data fetching and stateful logic
│   ├── use-service-requests.ts # List loading (race-safe, timeout, retry)
│   ├── use-service-request.ts  # Single request loading
│   ├── use-status-update.ts    # Status update (no double submit, failure handling)
│   ├── use-request-summary.ts  # Workload counts for the bento grid
│   ├── use-request-filters.ts  # Filters <-> URL query string
│   └── use-online-status.ts, use-delayed-flag.ts
└── lib/                        # Framework-free code
    ├── types.ts                # ServiceRequest, Status, Priority + type guards
    ├── api-client.ts           # The only place that calls fetch; ApiError
    ├── filter-requests.ts      # Pure filter/search/sort logic (unit tested)
    ├── mock-db.ts, seed-data.ts, simulate.ts   # Mock backend
    └── format.ts, config.ts, sim-settings.ts
```

**Principles:**
- **Components render, hooks decide.** Fetching, cancellation, retries and update rules live in hooks. That keeps components simple and lets the tricky logic be tested on its own.
- **One API client.** Every request goes through `api-client.ts`. It turns HTTP and network failures into a typed `ApiError` with a message the employee can understand, and keeps intentional cancellations (`AbortError`) separate from real failures.
- **Filters live in the URL** (`?status=Pending&priority=High&q=…`). They survive opening a request and pressing Back, and a filtered view can be shared as a link.
- **Pure logic is kept pure.** `filterRequests` has no framework code, so it's trivial to test.

---

## Design

The look combines **neo-brutalism** (thick black borders, hard offset shadows and flat, saturated colours) with a **bento grid** layout (tiles of different sizes in a grid).

- **Workload at a glance.** The dashboard opens with a bento grid: a greeting with the number of open requests, then one tile per status with its count, and a high-priority tile. **The tiles are the filters.** Tap *Pending* to show pending requests, and tap it again to show all. The selected tile looks pressed in and is marked "Showing". The counts come from a separate request for all of the employee's requests, so they don't change while searching.
- **The details page is a bento grid too:** the title across the top, then status, priority, assignee and last-updated tiles, then the description and the status update.
- **Status is shown by shape as well as colour.** An empty ring means *Pending* (yellow), a half-filled ring means *In Progress* (blue), and a check means *Completed* (green). The same glyph is used in tiles, on cards, on the details page and in the status picker, so it doesn't rely on colour alone.
- **Priority** is a three-bar meter on a coloured pill (red for high, orange for medium, grey for low).
- **Tactile controls.** Buttons and cards lift on hover and press down when tapped; the selected status option stays pressed. Motion is turned off for people who prefer reduced motion.
- **Contrast:** all text is black or near-black on light, saturated colours, well above WCAG AA. Focus is a thick black outline.
- **Typography:** *Space Grotesk*, installed from npm (`@fontsource-variable`), so builds don't depend on Google Fonts.
- **Tokens:** colours are Tailwind v4 theme tokens, and the border-plus-shadow look is two reusable utilities (`brut`, `brut-press`), all defined in `globals.css`.
- **On phones**, the bento collapses to two columns, and the save-status button sticks to the bottom of the screen within thumb reach.

## Features by task

### Task 1: Dashboard
- Lists the logged-in employee's requests, most recently updated first.
- **Search by title** is case-insensitive and **debounced** (300 ms) to avoid calling the API on every keystroke.
- **Filter by status** (tap a workload tile) and **priority** (select). These combine with each other and with search, so for example *High + Pending* shows only high-priority pending requests.
- Selecting a card opens the **details page** with every field.

### Task 2: Status updates
- The employee picks a status and confirms. The update is sent with `PATCH /api/requests/:id`, and the page updates **without a reload**.
- **Not optimistic:** the new status appears only after the server confirms it. If the save fails, the screen still shows the real saved status, so the employee is never misled.
- **Pressing the button several times:** a `useRef` flag blocks any second submit **immediately**, and the button and options are disabled while saving. The ref matters because a fast double tap can fire twice before React has re-rendered the button as disabled.
- **On failure:** a clear "**Not saved.** …" message with a **Try again** button.
- **On timeout (10 s) or a dropped connection** we can't know whether the server applied the change, so the app **re-fetches the request** and shows the actual saved state instead of guessing.
- Feedback is announced to screen readers (`aria-live`).

### Task 3: The stale-filter issue

**Symptom.** Select *Pending*, then quickly *Completed*: the Completed tab is highlighted but the list shows pending requests.

**Cause.** Every filter change started a new `fetch`, but earlier requests were never cancelled and their responses were never checked against the current filter. Response times vary (the mock API takes a random 300–1500 ms, like a real network), so responses can **arrive out of order**:

```
t=0ms     select Pending    → request A sent
t=50ms    select Completed  → request B sent
t=400ms   B arrives         → list shows Completed  ✓
t=1200ms  A arrives         → list overwritten with Pending  ✗
```

The original hook simply stored whichever response came back **last**. There was a second, smaller bug too: the outdated request's `.finally()` turned off the loading indicator while the current request was still in flight.

**Fix** (`src/hooks/use-service-requests.ts`):
1. Each request gets its own **`AbortController`**. The effect's cleanup runs whenever the filters change, and it **aborts the previous request**, so the browser stops downloading it.
2. Before updating state, the hook checks **`if (controller.signal.aborted) return`**. Even if an outdated response has already arrived, it's ignored. This covers the case where cancelling comes too late.
3. Errors caused by intentional cancellation are ignored, so the employee never sees a false "failed to load".

**Verification.**
- **Automated:** `src/hooks/use-service-requests.test.tsx` controls exactly when each mocked response resolves. It resolves *Completed* first and *Pending* last, then checks that the list shows only Completed and that the first request was aborted. A second test checks that loading stays on until the *latest* request finishes. **Both tests fail against the original hook and pass with the fix.**
- **Manual:** before the fix, quick Pending → Completed switching showed stale results in most attempts. After the fix, DevTools → Network shows the earlier request as *(canceled)*, and the list always matches the selected filter.
- **In git history:** the bug was committed in *"feat: add service requests dashboard…"* and fixed in *"fix: prevent outdated results when switching filters quickly"*.

**Related issue found later:** filters originally updated the URL with `router.replace()`. In the App Router that makes a server request even when only the query string changes, and when the device was **offline** it fell back to a full page load, which showed the browser's offline error page. Filters now update the URL with `window.history.replaceState()`, which Next.js keeps in sync with `useSearchParams`, so changing a filter needs no network at all.

### Task 4: Reliability

| Situation | Behaviour |
|---|---|
| Loading | Skeleton cards; screen readers hear "Loading requests…" |
| Slow connection | After 3 s: "This is taking longer than usual…". After 15 s the list request is cancelled and an error with retry is shown, so the employee never waits forever |
| No results | "No matching requests" with a **Clear filters** button, separate from "nothing assigned to you" |
| API unavailable | "Couldn't load your requests" + **Try again**. Results from other filters are cleared, never left on screen next to an error |
| Offline | A banner explains what won't work; the update button is disabled; the list **retries automatically** when the connection returns |
| Update fails | Covered in Task 2: "Not saved", the real status stays on screen, retry |
| Unknown request ID | "Request not found" (404) instead of a generic error |

### Task 5: Mobile and PWA

**Mobile:**
- Single-column, mobile-first layout that has been checked at 320, 360, 390, 768 and 1280 px with no horizontal scrolling.
- Tap targets on mobile are at least 40 px high (status options 48 px). The workload tiles use a two-column bento on phones and four columns on wider screens.
- Form fields use 16 px text on mobile so iOS doesn't zoom in when one is focused.
- Safe-area padding keeps content clear of the notch and home bar when installed.
- Accessibility: proper labels, `aria-pressed` on the filter tiles, radio group for status, live regions for results and feedback, and visible focus styles.

**What's implemented for PWA:**
- A web app manifest (`src/app/manifest.ts`) with `display: standalone`, theme colours and a start URL.
- Icons at 192 px, 512 px, maskable and Apple touch sizes, generated in code with `next/og` so there are no binary files to maintain.
- iOS `apple-mobile-web-app` metadata.

Chrome's installability check reports no errors. Run `npm run build && npm run start`, and an install icon appears in the address bar.

**Proposed offline approach** (not implemented, as the brief allows):
1. **Add a service worker**, for example with [Serwist](https://serwist.pages.dev/), the maintained successor of `next-pwa`, which plugs into the Next.js build.
2. **Cache the app shell** (JS, CSS, fonts, icons) with a *cache-first* strategy, so the app opens instantly and works with no connection.
3. **Cache GET `/api/requests` responses** with *network-first, falling back to cache*. Offline, the employee could still browse, search and filter their last-loaded requests and open their details. The UI would clearly label this as *"Saved copy from 10:42. You're offline."* so cached data is never mistaken for live data.
4. **Status updates should stay online-only by default**, because the brief stresses accurate information about whether an update succeeded. If offline updates were needed, I'd queue them in IndexedDB, show them as **"Waiting to sync"** rather than as saved, and replay them with Background Sync when the connection returns. Each queued update would carry the request's `lastUpdated` so the server can reject it if someone else changed the request in the meantime.
5. **Show an "update available, reload" prompt** when a new service worker is waiting, so employees don't stay on an old version.

### Task 6: Tests

**Unit and component tests.** `npm test` runs **15 tests in 5 files**:

| File | What it proves |
|---|---|
| `hooks/use-service-requests.test.tsx` | **The Task 3 fix:** out-of-order responses never show outdated results; the old request is aborted; loading isn't cleared early |
| `components/status-updater.test.tsx` | **A failed update** shows "Not saved", leaves the saved status unchanged and never reports a success; **clicking three times sends one request**; **retry** succeeds and confirms |
| `lib/summarize.test.ts` | The workload counts (per status, open, high priority) |
| `lib/filter-requests.test.ts` | The brief's example (*High + Pending*), only your own requests, case-insensitive search, filters combined with search, sort order |
| `app/api/requests/route.test.ts` | API contract: filtering via query string, a valid PATCH saves, an invalid status returns 400, an unknown ID returns 404, a simulated failure returns 503, and failed requests leave the data unchanged |

The tests focus on behaviour the employee would notice (what's shown, what's sent), not on implementation details. I checked that the key tests actually catch regressions: the race tests fail on the original hook, and removing the double-submit guard makes the status-updater test fail with *"called 3 times"*.

**End-to-end tests.** `npm run test:e2e` runs **4 Playwright tests** in a real Chromium browser, at a phone screen size, against a production build:

| File | What it proves |
|---|---|
| `e2e/stale-filter.spec.ts` | **Task 3 in a real browser.** The *Pending* response is deliberately delayed so it arrives **after** *Completed*. Only completed requests are shown, and the count matches the cards |
| `e2e/status-update.spec.ts` | **Double-click, then a third click while saving, sends exactly one request.** **A failed save** (the API returns 503) shows "Not saved" and keeps the real status; **Try again** saves it |
| `e2e/offline.spec.ts` | Going offline shows the banner; changing a filter shows a clear offline error instead of a broken page; reconnecting **reloads the list automatically** |

Network timing is controlled with Playwright's request interception, so each run is identical rather than relying on random delays. Both key tests were checked against broken code: with the original hook from the *"add service requests dashboard"* commit, the stale-filter test fails (*expected 0 Pending cards, received 5*), and without the double-submit guard the double-click test fails (*expected 1 request, received 3*).

**Continuous integration.** `.github/workflows/ci.yml` runs on every push to `main` and on pull requests. It runs type-check, lint (no warnings allowed), unit tests, production build and the end-to-end tests. If the end-to-end tests fail, the Playwright report and traces are uploaded so the failure can be replayed step by step.

---

## What I'd do next

- **Concurrent edits:** send the `lastUpdated` value seen by the employee with each PATCH, and have the API reject the update with `409 Conflict` if the request changed in the meantime.
- **Data layer:** for a larger app I'd use TanStack Query, which provides cancellation, caching, retries and invalidation. Here I wrote the hooks by hand so the race-condition fix is explicit and easy to review.
- **More end-to-end coverage:** Back keeps filters, the slow-connection notice, and visual regression screenshots of the bento layout.
- **Pagination or infinite scroll** for employees with many requests.
- **Real authentication** instead of the fixed mock user.
- **The service worker and offline read access** described above.

---

## Not implemented (by choice)

These were left out deliberately to keep the scope focused on the brief. They are **not implemented** in this project, but here's how I'd approach each one.

- **TanStack Query for data fetching.** It provides caching, retries, request cancellation and cache invalidation out of the box. I wrote the data hooks by hand on purpose, so the stale-filter fix (`AbortController` plus ignoring outdated responses) is explicit and easy to review rather than hidden inside a library. In a larger app I'd switch to TanStack Query.
- **Service worker and offline reading.** The PWA plan in [Task 5](#task-5-mobile-and-pwa) describes caching the app shell and the last-loaded requests. I didn't add a service worker because a misconfigured cache can keep serving old code after an update, which is a real risk for an app being reviewed and changed frequently. It deserves careful testing, including the "update available, reload" flow.
- **Pagination or infinite scroll.** The mock data is small, so the full list loads at once. With real data I'd add cursor-based pagination to the API and load more as the employee scrolls.
- **Real authentication.** The app uses a fixed mock user (Alex). A real version would sign employees in (for example, with the company's single sign-on) and the API would return only the signed-in employee's requests.
- **Error monitoring.** No error-tracking service is connected. In production I'd add one such as Sentry, so failed API calls and front-end errors are reported with enough context to fix them.
- **Detecting conflicting edits.** If two people update the same request, the last save wins. I'd send the `lastUpdated` value the employee saw with each update and have the API reject it with `409 Conflict` if the request has changed since, then show the latest version.
- **More end-to-end coverage.** For example: Back keeps filters, the slow-connection notice, and screenshot comparisons of the bento layout.

---

## Use of AI tools

I used **Claude (Anthropic)** as a step-by-step guide while building this project. It suggested me the project structure and the code for each step, and explained the cause of the stale-filter issue.

How I checked its output:
- I ran `tsc`, ESLint and the test suite after every step and committed only when all of them passed.
- I **reproduced the stale-filter bug in the browser before fixing it**, confirmed the regression tests fail against the buggy version, and re-checked manually in DevTools after the fix.
- I tried every reliability scenario myself with the network simulator and DevTools offline mode, on mobile and desktop sizes.
- Issues found during this process and fixed:
  - VS Code / Cursor's newer TypeScript rejected the `globals.css` import, so I added a `*.css` type declaration.
  - A JSX file had a `.ts` extension which caused error fixed it to `.tsx`.
  - Changing filters offline caused a full page reload, so I switched from `router.replace` to the History API.
  - The status chips were cut off at 320 px.
  - A `beforeEach(() => mock.mockReset())` returned the mock, which Vitest then ran as a cleanup function.