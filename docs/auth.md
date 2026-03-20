# Authentication

This application uses **Clerk** for all authentication. Do not introduce any other authentication library or mechanism.

## Environment Variables

The following environment variables are required and must be stored in `.env.local` (never commit this file):

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
```

See `.env.example` for the template.

## Package Imports

Clerk exports are split across two packages depending on context:

| Use case | Import from |
|---|---|
| React components (`ClerkProvider`, `SignedIn`, `SignedOut`, `SignInButton`, `SignUpButton`, `UserButton`) | `@clerk/nextjs` |
| Server-side utilities (`auth`, `currentUser`) | `@clerk/nextjs/server` |

Never import server utilities (`auth`, `currentUser`) in client components, and never import React components from `@clerk/nextjs/server`.

## ClerkProvider

`<ClerkProvider>` must wrap the entire application. It is placed once in `src/app/layout.tsx` as the outermost wrapper of the rendered tree.

```tsx
// src/app/layout.tsx
import { ClerkProvider } from "@clerk/nextjs";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
```

Do not add `<ClerkProvider>` to any other layout or page.

## Middleware

`src/middleware.ts` must use `clerkMiddleware()` from `@clerk/nextjs/server` to run Clerk on every request. The matcher must include both general routes and API routes.

```ts
// src/middleware.ts
import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

Do not modify the matcher pattern unless you fully understand the consequences.

## Conditional Rendering

Use `<SignedIn>` and `<SignedOut>` to show content based on authentication state. These components work in both Server and Client Components.

```tsx
import { SignedIn, SignedOut } from "@clerk/nextjs";

<SignedOut>
  {/* Shown only to unauthenticated users */}
</SignedOut>

<SignedIn>
  {/* Shown only to authenticated users */}
</SignedIn>
```

Never use raw JavaScript checks like `if (userId)` to conditionally render UI in components — use these Clerk components instead.

## Auth UI Components

Use the following Clerk components for sign-in, sign-up, and user account UI. Always open them in `mode="modal"` to avoid full-page redirects.

```tsx
import { SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";

// For unauthenticated users
<SignInButton mode="modal">
  <button>Sign In</button>
</SignInButton>

<SignUpButton mode="modal">
  <button>Sign Up</button>
</SignUpButton>

// For authenticated users
<UserButton />
```

Do not build custom sign-in or sign-up forms. Do not use Clerk's hosted pages unless explicitly required.

## Server-Side Authentication

To get the current user's ID in a Server Component or a `/data` helper function, use `auth()` from `@clerk/nextjs/server`.

```ts
import { auth } from "@clerk/nextjs/server";

const { userId } = await auth();
if (!userId) throw new Error("Unauthorized");
```

### Rules

- Always `await auth()` — it is an async function.
- Always check that `userId` is non-null before proceeding. Throw `new Error("Unauthorized")` if it is null.
- Never accept a `userId` as a parameter from the client. Always derive it server-side from the session.
- Never expose `userId` or session data to the client beyond what Clerk's own components provide.

## Route Protection

Routes are protected at the middleware level by `clerkMiddleware()`. However, every `/data` helper function must also independently verify the user is authenticated by calling `auth()` and checking `userId`. This provides defence-in-depth — a data function must never assume the caller has already verified authentication.

## Summary

| Concern | Rule |
|---|---|
| Auth library | Clerk only — no other auth mechanism |
| `ClerkProvider` | Once, in `src/app/layout.tsx` |
| Middleware | `clerkMiddleware()` in `src/middleware.ts` |
| Conditional UI | `<SignedIn>` / `<SignedOut>` components |
| Auth UI | `SignInButton`, `SignUpButton`, `UserButton` with `mode="modal"` |
| Server-side user ID | `auth()` from `@clerk/nextjs/server` — always `await`, always check for null |
| Client-supplied userId | Never accepted — always derived server-side |
