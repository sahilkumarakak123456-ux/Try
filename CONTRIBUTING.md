# Contributing to OneClick Album AI

Thank you for investing your time in contributing to our project!

## Branching Strategy
We use Git Flow. 
- `main` is the production branch.
- Feature branches should be named `feature/<sprint-name>-<description>`.

## Development Guidelines
1. **Modules**: Develop features module-by-module. No monolithic PRs.
2. **Database Changes**: Make sure to run `npx prisma db push` and `npx prisma generate` in `packages/database`.
3. **Commit Formatting**: We strictly enforce Conventional Commits (e.g. `feat: xyz`, `fix: abc`).

## Submitting Pull Requests
- Run type checks (`npx tsc --noEmit`).
- Run builds (`npm run build --workspaces`).
- Run tests (`npm run test --workspaces`).
