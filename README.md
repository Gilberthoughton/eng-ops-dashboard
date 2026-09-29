# Engineering Operations Dashboard

[![CI](https://github.com/Gilberthoughton/eng-ops-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/Gilberthoughton/eng-ops-dashboard/actions/workflows/ci.yml)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

A dashboard for engineering leadership to monitor **product health, deployment
status, incidents, delivery velocity, and team activity** at a glance. Built
with Next.js 15 (App Router), React, TypeScript (strict), TailwindCSS, Zustand,
and Recharts.

This is a portfolio project. The emphasis is on **engineering quality** —
strong typing, a clean component architecture, a swappable API service layer,
exhaustive loading/error/empty states, and a real test + CI pipeline — rather
than on flashy visuals.

> **Note on data:** the dashboard runs against a deterministic mock backend
> (`src/services/mock`) behind a typed API service layer. Swapping in a real
> HTTP backend requires changes to **one file** (`src/services/api.ts`) and
> nothing else.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Architecture Overview](#architecture-overview)
- [Component Hierarchy](#component-hierarchy)
- [Data & State Flow](#data--state-flow)
- [Folder Structure](#folder-structure)
- [Testing](#testing)
- [Engineering Decisions](#engineering-decisions)
- [Scripts](#scripts)

---

## Features

**Overview KPIs** — Active Users, Open Bugs, Features In Progress, Deployments
(30d), and an API Health indicator, each with a period-over-period delta that is
colored by *semantic* meaning (more users = good/green, more bugs = bad/red).

**Charts** (Recharts)

- Deployment Trend — daily deployments with failures overlaid
- Bug Resolution — bugs opened vs. resolved
- Active User Growth — daily active users over time
- Feature Delivery Velocity — planned vs. delivered story points per sprint

**Data Tables** — Recent Deployments, Active Incidents, Engineering Tasks, and
Release History, all rendered through one generic, strongly-typed table.

**Filtering** — a date-range selector (drives charts and time-scoped tables),
full-text search across table rows, and a task-status filter. All filter state
lives in a single store, so every panel reacts consistently.

**Robust UI states** — the dashboard has explicit **loading** (skeletons),
**error** (with retry), and **empty** states. One gap worth naming: the error
state renders only when there is no data, so a refresh that fails *after* a
successful load currently leaves the previous data on screen without surfacing
the failure.

**Responsive** — a single-column mobile layout scales up to a 4-column KPI grid
and 2-column chart grid on desktop.

---

## Tech Stack

| Concern          | Choice                                            |
| ---------------- | ------------------------------------------------- |
| Framework        | Next.js 15 (App Router; client components throughout) |
| Language         | TypeScript (`strict`, `noUncheckedIndexedAccess`) |
| Styling          | TailwindCSS 3 with a semantic token theme         |
| State management | Zustand                                           |
| Charts           | Recharts                                          |
| Testing          | Vitest + React Testing Library + jsdom            |
| Linting          | ESLint (`next/core-web-vitals`, `next/typescript`)|
| CI               | GitHub Actions (lint · typecheck · test · build)  |

---

## Quick Start

```bash
# Requirements: Node 20+
npm install

# Development server (http://localhost:3000)
npm run dev

# Production build + run
npm run build
npm start
```

Quality gates (everything CI runs):

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Vitest
npm run build       # Next production build
```

---

## Architecture Overview

The app is organized in **unidirectional layers**. UI never touches mock data
directly — it depends on the typed API service, which is the single seam where a
real backend would slot in.

```mermaid
flowchart TD
    subgraph UI["UI Layer — React components"]
        Page["app/page.tsx<br/>(server component shell)"]
        View["DashboardView<br/>(client orchestrator)"]
        Panels["Stats · Charts · Tables · Filters"]
    end

    Store["Zustand store<br/><i>data · status · filters</i>"]
    Service["API service layer<br/><code>services/api.ts</code>"]
    Mock["Mock backend<br/><code>services/mock</code>"]
    Utils["Pure helpers<br/><code>lib/utils.ts</code>"]
    Types["Shared types<br/><code>types/index.ts</code>"]

    Page --> View
    View --> Panels
    View -->|subscribe / dispatch| Store
    Store -->|fetch| Service
    Service -->|simulated network| Mock
    Panels -->|derive filtered views| Utils
    Types -. types .- Store
    Types -. types .- Service
    Types -. types .- Panels

    classDef faded fill:#1c2430,stroke:#26303d,color:#94a3b8;
    class Utils,Types faded;
```

**Request lifecycle**

1. `DashboardView` mounts and dispatches `fetchDashboard()` on the store.
2. The store sets `status: "loading"`, then calls the **API service**.
3. The service simulates latency and returns typed `DashboardData` (or throws
   `ApiError`, which the store maps to an error message).
4. Components subscribe to narrow store slices and derive their **filtered**
   view with pure helpers from `lib/utils` — keeping computation out of the
   store and fully unit-testable.

---

## Component Hierarchy

```mermaid
graph TD
    Root["RootLayout (app/layout.tsx)"] --> PageShell["DashboardPage (app/page.tsx)"]
    PageShell --> Sidebar
    PageShell --> Header
    PageShell --> View["DashboardView (client)"]

    View --> FilterBar
    View --> StatGrid["KPI grid"]
    View --> ChartGrid["Chart panels"]
    View --> TableStack["Table panels"]

    StatGrid --> StatCard["StatCard ×4"]

    ChartGrid --> C1["DeploymentTrendChart"]
    ChartGrid --> C2["BugResolutionChart"]
    ChartGrid --> C3["ActiveUserGrowthChart"]
    ChartGrid --> C4["FeatureVelocityChart"]

    TableStack --> T1["DeploymentsTable"]
    TableStack --> T2["IncidentsTable"]
    TableStack --> T3["TasksTable"]
    TableStack --> T4["ReleasesTable"]

    T1 & T2 & T3 & T4 --> DataTable["DataTable&lt;T&gt; (generic)"]
    DataTable --> EmptyState
    DataTable --> Skeleton

    FilterBar --> Select
    FilterBar --> SearchInput
    C1 & C2 & C3 & C4 --> ChartTooltip
    StatCard & T1 & T2 & T3 & T4 --> Badge
```

The four domain tables are thin wrappers that supply **typed columns** to a
single generic `DataTable<T>`; the four charts share one themed `ChartTooltip`
and color palette. Reuse is structural, not copy-paste.

---

## Data & State Flow

```mermaid
sequenceDiagram
    autonumber
    participant V as DashboardView
    participant S as Zustand store
    participant API as api.getDashboard()
    participant M as Mock backend

    V->>S: fetchDashboard()
    S->>S: status = "loading"  (skeletons render)
    S->>API: getDashboard()
    API->>M: buildDashboardData()
    alt success
        M-->>API: DashboardData
        API-->>S: data
        S->>S: status = "success"
        S-->>V: data (via slice subscription)
        V->>V: derive filtered charts/tables (lib/utils)
    else failure
        API-->>S: throw ApiError
        S->>S: status = "error", error = message
        S-->>V: error (ErrorState + retry)
    end
```

---

## Folder Structure

```
src/
├── app/                      # Next.js App Router
│   ├── layout.tsx            # Root layout + metadata
│   ├── page.tsx              # Dashboard shell (Sidebar + Header + View)
│   ├── globals.css           # Tailwind layers + base theme
│   ├── loading.tsx           # Route-level loading boundary
│   └── error.tsx             # Route-level error boundary
│
├── components/
│   ├── DashboardView.tsx     # Client orchestrator: fetch, filter, compose
│   ├── layout/               # Sidebar, Header
│   ├── stats/                # StatCard (+ skeleton)
│   ├── charts/               # 4 Recharts charts + shared ChartTooltip
│   ├── tables/               # Generic DataTable<T> + 4 domain tables
│   ├── filters/              # FilterBar (date range, status, search)
│   └── ui/                   # Primitives: Card, Badge, Select, SearchInput,
│                             #   Spinner, Skeleton, EmptyState, ErrorState
│
├── store/
│   └── dashboardStore.ts     # Zustand: server state + filters + actions
│
├── services/
│   ├── api.ts                # Typed API service layer (the backend seam)
│   └── mock/
│       └── data.ts           # Deterministic seeded dataset
│
├── lib/
│   ├── utils.ts              # Pure, tested helpers (format/filter/search)
│   └── constants.ts          # Status → label + color metadata
│
└── types/
    └── index.ts              # Single source of truth for domain types

tests/                        # Vitest: utils, components, store
```

**Why this shape:** dependencies point inward (`components → store → services`,
everything → `types`). Presentation, state, and data access are separable, so
each can be tested and replaced independently.

---

## Testing

```bash
npm test
```

32 tests across three layers:

- **Utilities** (`tests/utils.test.ts`) — formatting, date-range windowing,
  search, status filtering, percentage math. Includes a timezone-stability case
  that pins `formatDate` to UTC (preventing SSR/CSR hydration drift).
- **Components** (`tests/StatCard.test.tsx`, `tests/DataTable.test.tsx`) —
  rendering, the semantic up/down delta coloring, and the table's
  rows / empty / loading branches.
- **Store** (`tests/dashboardStore.test.ts`) — success and error lifecycles
  (with the API layer mocked) and all filter actions.

---

## Engineering Decisions

- **Typed API service as the backend seam.** The UI imports `api`, never the
  mock. The mock simulates latency and can be told to fail, which is how the
  loading and error states are exercised in development. Replacing it with
  `fetch` touches exactly one file.
- **Generic `DataTable<T>` over four bespoke tables.** Each domain table
  declares typed columns; cell renderers are type-checked against the row shape.
  No `any`, no duplicated table markup.
- **State vs. derivation split.** Zustand holds *state* (data, request status,
  filters). Filtering/derivation lives in pure functions in `lib/utils`, called
  from components via `useMemo`. This keeps the store small and makes the hard
  logic trivially unit-testable.
- **Semantic delta coloring.** A KPI's delta is green/red based on whether the
  movement is *good for that metric* (`trendPositiveIsGood`), so "Open Bugs −8%"
  correctly reads as positive.
- **Exhaustive status metadata.** Status → label/color maps are typed as
  `Record<Union, …>`, so adding a new status is a compile error until the UI
  handles it.
- **Deterministic data + UTC dates.** A seeded PRNG and a fixed snapshot make
  charts/tables reproducible across runs and CI; pinning date formatting to UTC
  avoids server/client hydration mismatches.
- **Strict TypeScript.** `strict` plus `noUncheckedIndexedAccess` catches a
  class of real bugs (e.g. unguarded array access) at compile time.
- **Accessibility basics.** Labeled controls, `role="status"`/`role="alert"` on
  async states, keyboard-focus rings, and semantic table markup.

### Possible Next Steps

Real REST/GraphQL backend, URL-synced filters (shareable views), virtualized
tables for large datasets, per-widget error boundaries, E2E tests (Playwright),
and a light theme via the existing token system.

---

## Scripts

| Script              | Description                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the dev server                 |
| `npm run build`     | Production build                     |
| `npm start`         | Serve the production build           |
| `npm run lint`      | ESLint                               |
| `npm run typecheck` | `tsc --noEmit`                       |
| `npm test`          | Run the Vitest suite                 |

---

Licensed under the [MIT License](LICENSE).
