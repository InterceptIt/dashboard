# Contributing to Intercept Dashboard

Thanks for contributing to the Intercept AI dashboard (Next.js). This guide covers local setup, development workflow, and pull requests.

## Ways to contribute

- Report bugs or request features via [GitHub Issues](https://github.com/InterceptIt/dashboard/issues)
- Improve UI/UX for traces, sessions, analytics, prompts, or settings
- Fix bugs in data fetching, forms, or navigation
- Improve accessibility, performance, and TypeScript types

## Development setup

### Prerequisites

- Node.js 20+
- npm
- A running Intercept [server](https://github.com/InterceptIt/server) (typically http://localhost:8080)

### Install and run

```bash
git clone https://github.com/InterceptIt/dashboard.git
cd dashboard
npm install
```

Configure the API base URL in `.env.local` (create from your local setup; do not commit secrets):

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

```bash
npm run dev
```

App: http://localhost:3000

### Project layout

```
dashboard/
├── src/app/          # Next.js App Router pages
├── src/components/   # UI components
├── src/contexts/     # React contexts
├── src/lib/          # Utilities and API clients
└── src/types/        # Shared TypeScript types
```

## Making changes

1. Branch from `main`:
   ```bash
   git checkout -b feat/short-description
   ```
2. Keep UI and behavior changes focused.
3. Exercise the flow in the browser against a local server.
4. Run lint (and build when touching routing or shared types).
5. Open a PR against `main`.

### Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`

Example: `fix: validate LLM provider settings form fields`.

## Quality checks

```bash
npm run lint
npm run build
```

Manually verify the screens you changed with the local server and seed data when relevant.

## Pull requests

- Prefer small PRs with screenshots or short notes for UI changes.
- Describe motivation and verification steps.
- Link issues (`Fixes #123`).
- Do not commit `.env.local`, tokens, or customer data.
- Preserve existing design tokens and component patterns unless the PR intentionally redesigns them.

## Code style

- Next.js 14 App Router + React 18 + TypeScript.
- Prefer existing libraries already in the repo (TanStack Query/Table, Zod, Zustand/Jotai, Radix).
- Keep components focused; colocate page-specific UI under the route when practical.
- Follow the project’s established CSS variables and layout conventions.

## Reporting security issues

Do not open a public issue for security vulnerabilities. Contact maintainers privately.

## License

By contributing, you agree that your contributions are licensed under the [Apache License 2.0](LICENSE).
