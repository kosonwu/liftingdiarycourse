# Routing

## Route Structure

All application routes must be nested under `/dashboard`. There are no application pages outside of `/dashboard` and its sub-routes (aside from the public home page at `/`).

```
/                        ← public home page
/dashboard               ← protected: requires authentication
/dashboard/[feature]     ← protected: all sub-routes inherit protection
```

Do not create application pages at arbitrary top-level routes (e.g., `/settings`, `/profile`). All such pages must live under `/dashboard`.

## Route Protection

All `/dashboard` routes are protected — only authenticated users may access them. Route protection is enforced at the **middleware level** using `clerkMiddleware()` in `src/middleware.ts`.

### How to protect routes

Use `createRouteMatcher` from `@clerk/nextjs/server` to define which routes are protected, and call `auth.protect()` inside the middleware for those routes.

```ts
// src/middleware.ts
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

### Rules

- Route protection is always implemented in `src/middleware.ts` — never inside page components or layouts.
- Do not use `<SignedIn>` / `<SignedOut>` as a substitute for middleware-level route protection on dashboard pages. Those components control rendering; the middleware controls access.
- The pattern `/dashboard(.*)` must cover all current and future sub-routes — do not add individual matchers per route.
- `auth.protect()` will automatically redirect unauthenticated users to the Clerk sign-in flow. Do not implement a manual redirect.

## Adding New Routes

When adding a new page to the application:

1. Create the page under `src/app/dashboard/` (e.g., `src/app/dashboard/settings/page.tsx`).
2. No additional middleware changes are needed — the `/dashboard(.*)` matcher already covers it.
3. Link to the new route using Next.js `<Link href="/dashboard/settings">` — never use `<a>` tags for internal navigation.

## Summary

| Concern | Rule |
|---|---|
| Route namespace | All app pages under `/dashboard` |
| Route protection | Enforced in `src/middleware.ts` via `clerkMiddleware` + `createRouteMatcher` |
| Protected pattern | `/dashboard(.*)` covers all sub-routes |
| Unauthenticated access | `auth.protect()` handles redirect — no manual redirect needed |
| New routes | Add under `src/app/dashboard/` — no middleware changes required |
