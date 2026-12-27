# Intercept Dashboard

Web dashboard for [Intercept AI](https://github.com/InterceptIt) — explore traces, sessions, analytics, prompts, and settings for your AI applications.

## Features

- Organization and project dashboards
- Trace and session exploration
- Cost, performance, and budget analytics
- Prompt management and playground UI
- MCP monitoring views
- LLM provider configuration

## Prerequisites

- Node.js 20+
- npm
- A running [Intercept server](https://github.com/InterceptIt/server) (default: http://localhost:8080)

## Quick start

```bash
git clone https://github.com/InterceptIt/dashboard.git
cd dashboard
npm install
```

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

```bash
npm run dev
```

Open http://localhost:3000.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Next.js development server |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npm run lint` | ESLint |

## Tech stack

- Next.js 14 (App Router)
- React 18 + TypeScript
- TanStack Query / Table
- Zod, Zustand / Jotai
- Radix UI, Recharts / Visx

## Project structure

```
dashboard/
├── src/app/          # App Router pages
├── src/components/   # UI components
├── src/contexts/     # React contexts
├── src/lib/          # API clients and utilities
└── src/types/        # Shared types
```

## Related repositories

| Repo | Role |
|------|------|
| [server](https://github.com/InterceptIt/server) | Backend API |
| [python-sdk](https://github.com/InterceptIt/python-sdk) | Python instrumentation |
| [ts-sdk](https://github.com/InterceptIt/ts-sdk) | TypeScript / JavaScript SDK |
| [assets](https://github.com/InterceptIt/assets) | Shared brand assets |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[Apache License 2.0](LICENSE)
