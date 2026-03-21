# Server Components

## Next.js 15 — Params Are Promises

In Next.js 15, the `params` and `searchParams` props passed to page components are **Promises**, not plain objects. You must `await` them before accessing any values.

### Params

```tsx
// Correct
type PageProps = {
  params: Promise<{ workoutId: string }>;
};

export default async function Page({ params }: PageProps) {
  const { workoutId } = await params;
  // ...
}
```

```tsx
// Forbidden — will throw at runtime
export default async function Page({ params }: { params: { workoutId: string } }) {
  const { workoutId } = params; // ❌ params is a Promise
}
```

### Search Params

```tsx
// Correct
type PageProps = {
  searchParams: Promise<{ date?: string }>;
};

export default async function Page({ searchParams }: PageProps) {
  const { date } = await searchParams;
  // ...
}
```

## Rules

| Rule | Requirement |
|------|-------------|
| `params` type | Always `Promise<{ ... }>` |
| `searchParams` type | Always `Promise<{ ... }>` |
| Accessing values | Always `await` before destructuring |
| Page component | Must be `async` to use `await` |
