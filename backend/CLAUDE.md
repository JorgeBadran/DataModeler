# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run start:dev      # Start with hot reload (development)
npm run build          # Compile TypeScript to /dist
npm run start:prod     # Run compiled app (node dist/main)
npm run lint           # ESLint with auto-fix
npm run format         # Prettier formatting
npm run test           # Unit tests
npm run test:watch     # Unit tests in watch mode
npm run test:cov       # Unit tests with coverage
npm run test:e2e       # End-to-end tests
```

## Architecture

**Stack:** NestJS 11 + TypeScript + PostgreSQL via TypeORM + JWT auth (Passport.js)

**API prefix:** `/api` — CORS enabled for `http://localhost:5173`

### Module structure

Each domain is a self-contained NestJS module with controller → service → TypeORM repository:

- `AuthModule` — JWT login/register/refresh/logout with httpOnly cookie for refresh tokens
- `UsersModule` — User entity (uuid, email unique, name, password_hash)
- `ProjectsModule` — Projects per user; includes `GET /:id/export/sql` for SQL DDL generation
- `TablesModule` — Tables within projects with posX/posY float coords for visual positioning
- `ColumnsModule` — Column definitions (name, type, nullable, primary, unique, defaultVal)
- `RelationsModule` — FK relationships (ONE_TO_ONE, ONE_TO_MANY, MANY_TO_MANY) between tables/columns

### Data model hierarchy

```
User → Projects → Tables → Columns
                         → Relations (source/target table + column)
User → RefreshTokens
```

Cascade deletes flow from parent to children (project delete → tables → columns/relations).

### Auth flow

- Login returns short-lived JWT access token + httpOnly refresh token cookie
- `JwtAuthGuard` protects routes; services perform ownership checks (throw `ForbiddenException` if user doesn't own resource)
- Refresh tokens stored in `refresh_tokens` table with expiration

### Environment variables

See `.env.example`. Required: `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`. Optional: `PORT` (default 3000), `JWT_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`.
