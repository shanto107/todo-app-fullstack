# Project Architecture Context

Use this document as a starting context when implementing features in this repository. Confirm details in the current source before changing code; this describes the `frontend-typescript` and `backend-typescript` projects.

## Product and project boundaries

- `frontend-typescript` is the React SPA, built and served by Vite.
- `backend-typescript` is the Node.js/Express API and Better Auth server.
- PostgreSQL access is through Drizzle ORM.
- The frontend and backend are separate TypeScript projects. They share a repository, but do not share a generated API contract. Frontend API response types and backend request/response schemas are maintained separately.
- Backend also contains schema definitions for office, ticket, and other domains. Check `backend-typescript/src/routes/index.ts` before assuming a schema has a working API: currently registered application routers are health, tasks, profile settings, and phone verification.

## Frontend architecture

### Startup and app shell

- Entry: `frontend-typescript/src/main.tsx` mounts `App` under React `StrictMode`, `QueryProvider`, and `ThemeProvider`.
- `src/App.tsx` adds the Sonner toaster and `AppRouter`.
- Router: `src/app/router/index.tsx` uses React Router v7. It has guest routes, email/password recovery/verification routes, the two-factor challenge route, protected settings routes, and task routes.
- Layouts live in `src/app/layouts/`; common UI and form infrastructure live in `src/components/common/` and `src/components/ui/`.
- UI components are local wrappers/customizations, often built on Base UI. Use existing local components (`Button`, `Toggle`, `Dialog`, `Sheet`, etc.) rather than importing a second primitive implementation.

### Feature layout and data flow

Features live under `src/features/<feature>/`, generally organized as:

```text
api/          request functions
components/   feature UI
hooks/        React Query and form hooks
pages/        route-level screens
schemas/      Zod validation
types/        frontend TypeScript models
constants/    query keys, form defaults, route/domain constants
helpers/      pure feature helpers
```

Typical request flow:

```text
page/component -> feature hook -> feature api function -> apiFetch -> Express API
```

- TanStack Query setup: `src/services/query-client.ts` and `src/app/providers/query-provider.tsx`. Defaults include one-minute query staleness, three retries, no refetch on window focus, and a global mutation error toast.
- Query key factories should be used for queries and mutation invalidation (`features/tasks/constants/tasks.key-factory.ts`, `features/settings/hooks/key-factory.ts`).
- `src/lib/api/client.ts` provides `apiFetch<T>()`: same-origin URL, `credentials: "include"`, JSON/FormData handling, parsing of the shared `{ success, code, message, data, errors }` envelope, and optional Zod response validation. API paths are centralized in `src/constants/endpoints.ts`.
- Better Auth uses `src/services/auth-client.ts` directly, not `apiFetch`. Its endpoints are under `/api/auth/*`; cookie credentials are included. Additional user fields are manually declared in `inferAdditionalFields` because the frontend should not import the backend's full `auth` type graph. Two-factor client behavior is configured there too.
- Forms use the shared TanStack Form setup from `src/components/common/form/hooks.ts` and field components under `src/components/common/form/fields/`. Put validation in the feature's Zod schema and keep submit/mutation behavior in the feature hook/form layer.

### Main frontend features

- `auth`: sign up/in, forgot/reset password, email verification, logout, and the SMS two-factor challenge.
- `tasks`: query-driven task lists/details, filtering, sorting, pagination, counts, CRUD, bulk operations, restore, and soft-delete flows.
- `settings`: profile/details and image management; password, sessions, phone verification, and two-factor controls; organization/preferences pages.

## Backend architecture

### Startup and request routing

- `src/server.ts` loads config/database and calls `createApp`.
- `src/app.ts` configures CORS, Helmet, Better Auth's Node handler at `/api/auth/*`, JSON parsing, the application API router at `/api`, and the final error handler.
- `src/routes/index.ts` assembles feature routers. Authenticated route groups use `requireAuth`, which gets the Better Auth session and places it in `res.locals.auth`.
- Better Auth's own `/api/auth/*` handler is separate from the Express modules under `/api/...`.

### Module pattern

Application domains use a dependency-injected module pattern:

```text
routes -> controllers -> service -> repository -> Drizzle/PostgreSQL
                 validation middleware (Zod)
```

- Each feature's `*.module.ts` builds repository, service, and controller instances, usually with the shared `DB` passed in.
- Routes attach Zod validation middleware before controller handlers.
- Controllers use `attempt(...)`, pass failures to Express `next`, and format successful responses with `sendSuccess`.
- Services own business rules and translate outcomes/errors. Repositories own Drizzle queries and mutations.
- Shared error classes and response handling are in `src/utils/errors/` and `src/utils/helper-functions/http-response.ts`; `src/middlewares/error-handler.ts` maps validation, app, upload, and unexpected errors to the API envelope.
- Backend local imports use the `#src/*.js` package import mapping in `package.json`; source code imports use `.js` specifiers. The mapping resolves to TypeScript in development and `dist` in production.

### Database and backend domains

- Drizzle connection and schema aggregation: `src/db/index.ts`, `src/db/schema/index.ts`.
- Schemas are in `src/db/schema/`; migrations are in `src/db/migrations/`. Update schema and use the existing Drizzle migration workflow for DB changes.
- Tasks: `src/modules/tasks/` implements validated list/detail/create/update/soft-delete/restore and bulk actions. Task schemas/types derive from Zod and Drizzle.
- Profile: `src/modules/settings/profile/` handles profile reads/updates, designation validation, and image changes. Profile update helper invalidates phone verification and two-factor state when the phone number actually changes.
- Phone verification: `src/modules/settings/security/phone-verification/` implements status, send OTP, and verify OTP with repositories, rate/cooldown rules, hashed challenge values, and an SMS provider abstraction. The current provider is a mock.
- Better Auth configuration is in `src/utils/auth/auth.ts`: email/password, email verification and password reset mail, additional user fields, organization/two-factor plugins, SMS OTP delivery, and auth/database hooks.
- Runtime environment values are loaded in `src/config.ts` using `loadEnvVariable`. Use `.env.example` for variable names; do not put secret values in source or docs.

## Cross-project behavior to keep in sync

- `auth.ts` defines Better Auth user fields/plugins; `frontend-typescript/src/services/auth-client.ts` manually mirrors frontend-visible additional user fields. Keep both declarations aligned without importing the server auth config into the frontend.
- Frontend endpoint definitions and response types must match Express route paths and response envelope/data shapes. Update both sides when an API contract changes.
- Phone change invalidates phone verification and disables 2FA server-side. Profile save refreshes phone status and the Better Auth session so settings UI reflects that state.
- Enabling SMS 2FA requires a verified phone. This is enforced in the UI and by the backend auth hook. 2FA enable/disable requires the user's password.
- `/two-factor` is a special route outside the authenticated route guard: a valid Better Auth 2FA challenge cookie is the server-side gate. Do not treat the URL alone as authorization.

## Feature implementation checklist

1. Identify the owning feature and follow its existing naming and file layout.
2. For an API feature, define/adjust backend Zod validation, route, controller, service, repository, response type, and DB schema/migration as needed.
3. Add the frontend endpoint to `src/constants/endpoints.ts` when applicable, then implement the API function, feature types/schema, query or mutation hook, and UI.
4. Use existing query keys and invalidate/refetch dependent data after mutations.
5. Preserve cookie auth and enforce access/business rules on the backend as well as in UI state.
6. For forms, use shared form components and feature Zod schemas. For UI, reuse local primitives and match neighboring components.
7. Check whether session state, query caches, phone verification, and related auth state need refreshing after a mutation.
8. Existing test scripts: frontend has `typecheck`, `lint`, and `build`; backend has `typecheck`, `lint`, `build`, unit tests, and integration tests. Tests currently present include backend task service unit and task API integration coverage.

## Prompt context block

When asking for a feature, append a task-specific request after this block:

> This repository has a React 19 + TypeScript + Vite frontend in `frontend-typescript` and a Node/Express + TypeScript + Better Auth + Drizzle/PostgreSQL backend in `backend-typescript`. Frontend features use `api/`, `components/`, `hooks/`, `pages/`, `schemas/`, and `types/`; data access usually flows through TanStack Query hooks to feature API functions and the shared `apiFetch` client. Backend application routes follow validation middleware -> controller -> service -> repository -> Drizzle, assembled by feature modules in `src/routes/index.ts`. Better Auth is mounted separately at `/api/auth/*`. Follow nearby patterns, keep frontend and backend API contracts aligned, enforce authorization/business rules server-side, reuse local UI/form primitives, and update/invalidate query/session state after mutations. First inspect the relevant neighboring files and explain the intended file changes; then implement the requested feature.
