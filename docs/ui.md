# UI Coding Specifications

## Component Library

This project uses **shadcn/ui** as the sole UI component library.

- All UI elements must be built using shadcn/ui components.
- Creating custom components is strictly prohibited.
- If a required component does not exist in shadcn/ui, add it via the shadcn CLI (`npx shadcn@latest add <component>`).

## Date Formatting

All dates must be formatted using `date-fns`. The required display format is:

```
1st Sep 2025
2nd Aug 2025
3rd Jan 2026
4th Jun 2024
```

This is: **ordinal day** + **abbreviated month** + **4-digit year**.

### Implementation

Install `date-fns` if not already present:

```bash
npm install date-fns
```

Use the following pattern to format dates:

```ts
import { format } from "date-fns";

function formatDate(date: Date): string {
  const day = date.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
      ? "nd"
      : day % 10 === 3 && day !== 13
      ? "rd"
      : "th";

  return `${day}${suffix} ${format(date, "MMM yyyy")}`;
}
```

### Usage Example

```ts
formatDate(new Date("2025-09-01")); // "1st Sep 2025"
formatDate(new Date("2025-08-02")); // "2nd Aug 2025"
formatDate(new Date("2026-01-03")); // "3rd Jan 2026"
formatDate(new Date("2024-06-04")); // "4th Jun 2024"
```

Do not use `toLocaleDateString`, `Intl.DateTimeFormat`, or any other date formatting approach. Always use `date-fns`.
