# Feature Folder Reorganization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Group implementation and tests by product feature without changing routes, behavior, or public asset URLs.

**Architecture:** Keep `src/app` route files and `src/proxy.ts` in their Next.js convention locations. Move reusable code into `src/features/{auth,cv,cv-checker,interview,practice,dashboard,profile,settings}` and cross-cutting code into `src/shared`. Update every import and test fixture path as files move. Keep migrations and public assets in place.

**Tech Stack:** Next.js 16.3.6, React 19.3.0, TypeScript, Node test runner.

**Spec:** Approved folder proposal in the current conversation.

## Global Constraints

- Preserve route URLs, route handlers, `src/proxy.ts`, and `public` URLs.
- Preserve runtime behavior; this is a file relocation and import update only.
- Keep tests runnable and update path-based fixtures and docs.
- Do not alter generated files, migrations, secrets, or reports.

## Review Focus

- Aliased imports must resolve to the new paths.
- Relative imports between moved feature files must resolve.
- Node test fixtures use path strings and mocked module names that must match transpiled imports.
- Public route paths and static assets must remain unchanged.
- Server-only modules must not leak into client components.

---

### Task 1: Baseline and relocation map

- [ ] Run the full Node test suite, typecheck, lint, and build baseline.
- [ ] Record every source and test file to move and its destination.
- [ ] Write a failing relocation guard that asserts expected destinations and unchanged route files.

### Task 2: Feature and shared source files

- [ ] Move `src/lib`, `src/components`, and `src/hooks` implementation files according to the map.
- [ ] Rewrite alias and relative imports for moved sources and unchanged routes.
- [ ] Run typecheck, lint, and focused tests; repair path-only failures.

### Task 3: Test and documentation layout

- [ ] Move test files into feature folders and update fixture imports and source path strings.
- [ ] Update `README.md` and active `docs/*.md` file references and test commands.
- [ ] Keep archival material unchanged.

### Task 4: Verification

- [ ] Run the complete Node test suite, typecheck, lint, and build.
- [ ] Smoke-test representative public and protected routes where environment permits.
- [ ] Compare route file paths and public asset paths with the baseline; inspect the diff for behavior changes.
