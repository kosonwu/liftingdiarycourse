# Data Mutations

## Overview

All data mutations (inserts, updates, deletes) follow a strict two-layer architecture:

1. **`/data` helper functions** — thin wrappers around Drizzle ORM calls that perform the actual database write.
2. **Server Actions in `actions.ts`** — co-located with their page/feature, responsible for validating input and calling `/data` helpers.

No other mutation mechanism is permitted.

## Layer 1 — `/data` Helper Functions

All database writes must be implemented as helper functions inside `src/data/`. These functions:

- Use **Drizzle ORM** exclusively — raw SQL via `db.execute()` is forbidden.
- Are called only from Server Actions, never directly from components.
- Always verify the current user via `auth()` from `@clerk/nextjs/server` before writing, and scope every write to that `userId`.
- Never accept a `userId` as a parameter — always derive it server-side from the session.

```ts
// src/data/workouts.ts
import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { workouts } from "@/db/schema";

export async function createWorkout(name: string, date: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  await db.insert(workouts).values({ userId, name, date });
}
```

## Layer 2 — Server Actions in `actions.ts`

Server Actions must be defined in a file named **`actions.ts`** co-located with the page or feature they belong to (e.g., `src/app/dashboard/actions.ts`).

Every `actions.ts` file must begin with the `"use server"` directive.

```ts
"use server";
```

### Typed Parameters — No FormData

All Server Action parameters must be explicitly typed using TypeScript types or interfaces. `FormData` is strictly forbidden as a parameter type.

```ts
// Correct
export async function createWorkout(name: string, date: string) { ... }

// Forbidden
export async function createWorkout(formData: FormData) { ... }
```

### Zod Validation

Every Server Action must validate all of its parameters using **Zod** before doing anything else. Define the schema at the top of the action, parse the arguments, and use the validated output for all subsequent logic.

Install Zod if not already present:

```bash
npm install zod
```

```ts
"use server";

import { z } from "zod";
import { createWorkout } from "@/data/workouts";

const createWorkoutSchema = z.object({
  name: z.string().min(1).max(255),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be a valid date in YYYY-MM-DD format"),
});

export async function createWorkoutAction(name: string, date: string) {
  const { name: validatedName, date: validatedDate } = createWorkoutSchema.parse({ name, date });
  await createWorkout(validatedName, validatedDate);
}
```

Use `.parse()` (throws on invalid input) rather than `.safeParse()` unless you need to return structured error information to the caller.

### No Redirects in Server Actions

Do not call `redirect()` inside a Server Action. Server Actions must return data or throw errors — navigation is the caller's responsibility.

After a Server Action resolves, the calling Client Component should handle the redirect using the Next.js router:

```tsx
"use client";

import { useRouter } from "next/navigation";
import { createWorkoutAction } from "./actions";

function CreateWorkoutForm() {
  const router = useRouter();

  async function handleSubmit() {
    await createWorkoutAction("Leg Day", "2026-03-20");
    router.push("/dashboard");
  }

  // ...
}
```

### Calling from Components

Server Actions are called directly from Server or Client Components. Do not create Route Handlers (`/api` routes) as a proxy for mutations.

```tsx
// src/app/dashboard/page.tsx (Server Component)
import { createWorkoutAction } from "./actions";

export default function DashboardPage() {
  return (
    <form action={createWorkoutAction}>
      {/* ... */}
    </form>
  );
}
```

For programmatic calls from Client Components, import and call the action directly:

```tsx
"use client";

import { createWorkoutAction } from "./actions";

function CreateWorkoutButton() {
  async function handleClick() {
    await createWorkoutAction("Leg Day", "2026-03-20");
  }
  return <button onClick={handleClick}>Create</button>;
}
```

## Full Example

```
src/
  app/
    dashboard/
      page.tsx         ← calls the action
      actions.ts       ← "use server", Zod validation, calls /data helper
  data/
    workouts.ts        ← Drizzle ORM write, auth check
```

```ts
// src/data/workouts.ts
import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { workouts } from "@/db/schema";

export async function createWorkout(name: string, date: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  await db.insert(workouts).values({ userId, name, date });
}
```

```ts
// src/app/dashboard/actions.ts
"use server";

import { z } from "zod";
import { createWorkout } from "@/data/workouts";

const schema = z.object({
  name: z.string().min(1).max(255),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function createWorkoutAction(name: string, date: string) {
  const validated = schema.parse({ name, date });
  await createWorkout(validated.name, validated.date);
}
```

## Summary

| Rule | Requirement |
|---|---|
| Where to write DB mutations | `/data` helper functions only — Drizzle ORM, no raw SQL |
| Where to define Server Actions | `actions.ts` co-located with the page/feature |
| `"use server"` directive | Required at the top of every `actions.ts` |
| Parameter types | Explicit TypeScript types — `FormData` is forbidden |
| Input validation | Zod schema required in every Server Action, before any other logic |
| User identity in `/data` | Always derived from `auth()` server-side — never accepted as a parameter |
