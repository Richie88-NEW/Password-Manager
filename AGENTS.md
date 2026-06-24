# Project Coding Rules

## Tech Stack

- Frontend: React + TypeScript + Vite
- Styling: Tailwind CSS
- Backend: Node.js + Express
- Data storage: local encrypted JSON file (Node.js built-in file system)
- Package manager: pnpm

## Commands

- Install: pnpm install
- Dev server: pnpm dev
- Test: pnpm test
- Lint: pnpm lint
- Build: pnpm build

## Coding Rules

- Follow existing file structure.
- Do not introduce new libraries unless clearly needed.
- Prefer small, focused changes.
- Use TypeScript types instead of `any` unless unavoidable.
- Keep components under 200 lines when practical.
- Put reusable UI in `src/components`.
- Put API calls in `src/lib/api`.

## Verification

Before finishing, run:

- pnpm lint
- pnpm test
- pnpm build
