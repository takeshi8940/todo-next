# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Production build
npm run lint     # Run ESLint
```

No test runner is configured in this project.

## Architecture

Single-page Next.js app (App Router) with all logic in `src/app/page.tsx`. There are no API routes or server components beyond the root layout — the page is a Client Component (`"use client"`).

**State management** uses `useReducer` with a `todoReducer` function defined at the top of `page.tsx`. All todo mutations go through `dispatch` with typed actions defined in `src/types/todo.ts`.

**Styling** is Tailwind CSS with two custom component classes defined in `globals.css`:
- `.todo-checkbox` / `.todo-checkbox.checked` — circular checkbox button
- `.filter-tab` / `.filter-tab.active` — filter pill buttons

Custom animations (`animate-slide-in`, `animate-fade-in`) are defined in `tailwind.config.ts`.

**Icons** are inline SVG components (`CheckIcon`, `TrashIcon`, `PlusIcon`, `ClipboardIcon`) defined in `page.tsx` — no icon library is used.

The delete animation works by setting local `deleting` state in `TodoItem`, applying CSS transition classes for 180ms, then calling the actual `onDelete` callback via `setTimeout`.
