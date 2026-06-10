# Contributing

Thanks for your interest in improving this project! This guide covers local
setup, the quality bar, and the commit/PR conventions.

## Prerequisites

- Node.js 20+ (see [`.nvmrc`](.nvmrc))

## Setup

```bash
npm install
```

`npm install` also wires up Git hooks via **husky** (through the `prepare`
script), so linting runs automatically before each commit — no extra step.

```bash
npm run dev      # start the dev server at http://localhost:3000
```

## Quality gate

These are the same checks CI runs — please make sure they pass before pushing:

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Vitest
npm run build       # production build
```

On commit, **lint-staged** runs `eslint --fix` against your staged `.ts`/`.tsx`
files automatically.

## Commit messages

This repository follows
[**Conventional Commits**](https://www.conventionalcommits.org/).

```
<type>(<optional scope>): <short summary>
```

Common types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`, `build`.

Examples:

```
feat(charts): add feature delivery velocity chart
fix(utils): pin formatDate to UTC to avoid hydration drift
docs(readme): add component hierarchy diagram
chore(deps): bump recharts to 2.15
```

## Pull requests

1. Branch off `main` (`git switch -c feat/short-description`).
2. Keep changes focused; update tests and docs alongside code.
3. Ensure the quality gate passes.
4. Open a PR with a Conventional-Commits-style title and fill in the template.

## Reporting bugs / requesting features

Use the issue templates under **Issues → New issue**.
