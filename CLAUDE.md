# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Documentation First

**Before generating any code, Claude Code must read all relevant documentation files in the `docs/` directory.**

- Always consult `docs/` for specifications before writing or modifying any code.
- Code that conflicts with the guidelines in `docs/` must not be generated.
- If a `docs/` file covers the area being worked on (UI, data, API, etc.), its rules take precedence.

- /docs/auth.md
- /docs/data-fetching.md
- /docs/data-mutations.md
- /docs/ui.md
- /docs/server-components.md
- /docs/routing.md

## Project Overview

This is a Next.js 16.1.6 application using the App Router architecture, TypeScript, React 19, and Tailwind CSS 4. Authentication is handled by Clerk.

## Development Commands

- `npm run dev` - Start the development server on http://localhost:3000
- `npm run build` - Create a production build
- `npm start` - Start the production server
- `npm run lint` - Run ESLint (uses eslint-config-next with TypeScript support)

## Architecture

**Next.js App Router**: Uses the `src/app` directory structure with file-based routing.

**Styling**: Tailwind CSS 4 configured through PostCSS (`@tailwindcss/postcss` plugin). Theme customization uses the inline `@theme` directive in `src/app/globals.css` with CSS custom properties for colors and fonts.

**TypeScript Configuration**: Path alias `@/*` maps to `./src/*` for cleaner imports.

**Fonts**: Uses Next.js font optimization with Geist Sans and Geist Mono from Google Fonts, configured as CSS variables in the root layout.

**Layout Structure**: Root layout (`src/app/layout.tsx`) handles metadata and font loading. All pages are children of this layout.

## Authentication Setup

**Clerk Integration**: Uses `@clerk/nextjs` for authentication with the App Router pattern.

**Environment Variables Required**:
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Get from Clerk Dashboard
- `CLERK_SECRET_KEY` - Get from Clerk Dashboard
- Store these in `.env.local` (never commit to git)
- See `.env.example` for template

**Middleware**: `src/middleware.ts` uses `clerkMiddleware()` from `@clerk/nextjs/server` to protect routes and handle authentication.

**Key Implementation Details**:
- `<ClerkProvider>` wraps the entire app in `src/app/layout.tsx`
- Use `<SignedIn>` and `<SignedOut>` components to show conditional content
- Import React components from `@clerk/nextjs`
- Import server utilities from `@clerk/nextjs/server`

## Key Files

- `src/app/page.tsx` - Home page component with authentication-aware UI
- `src/app/layout.tsx` - Root layout with Clerk provider and auth buttons
- `src/middleware.ts` - Clerk middleware for route protection
- `src/app/globals.css` - Global styles with Tailwind import and theme configuration
- `.env.local` - Environment variables (not committed to git)
- `.env.example` - Environment variable template
- `next.config.ts` - Next.js configuration
- `eslint.config.mjs` - ESLint configuration using flat config format
- `tsconfig.json` - TypeScript configuration with strict mode enabled
