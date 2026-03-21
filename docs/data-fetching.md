# Data Fetching

## Server Components Only

All data fetching in this application MUST be performed exclusively through **server-side components**.

- Data MUST NOT be fetched via Route Handlers (API routes)
- Data MUST NOT be fetched via client components (e.g., `useEffect`, `fetch` in `"use client"` components)
- Data MUST NOT be fetched via any other mechanism

This is a strict requirement. Every page or component that needs data must be a React Server Component that fetches data directly.

## Database Access via `/data` Directory

All database queries MUST be performed through helper functions located in the `/data` directory.

- Never write database queries directly inside page or component files
- All `/data` helper functions MUST use **Drizzle ORM** to query the database
- Raw SQL is strictly forbidden — do not use `db.execute()` with raw SQL strings or any other raw query mechanism

## Data Isolation — Users Can Only Access Their Own Data

This is a critical security requirement.

- Every query in `/data` helper functions MUST be scoped to the currently authenticated user
- Always retrieve the current user's ID (e.g., via `auth()` from `@clerk/nextjs/server`) and filter all queries by that ID
- Never return data that belongs to another user
- Never accept a `userId` as a parameter from the client — always derive it server-side from the session

### Example Pattern

```ts
// data/workouts.ts
import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function getWorkouts() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  return db.select().from(workouts).where(eq(workouts.userId, userId));
}
```

```tsx
// app/dashboard/page.tsx (Server Component)
import { getWorkouts } from "@/data/workouts";

export default async function DashboardPage() {
  const workouts = await getWorkouts();
  return <div>{/* render workouts */}</div>;
}
```

## Summary

| Rule | Requirement |
|------|-------------|
| Where to fetch data | Server Components only |
| Where to write queries | `/data` directory helper functions only |
| ORM | Drizzle ORM — no raw SQL |
| Data scope | Current authenticated user only — always filter by userId from session |
