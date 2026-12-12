# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary user is the library's author, building their own React apps and using the library as the shared UI across them. Other developers who install it from npm are welcome but secondary.

## Product Purpose

`@pk-design/react-tailwind` is a typed React and Tailwind CSS component library. It exists so the author's apps share one set of components instead of rebuilding them in each app. It succeeds when an app can use a component as it ships, and upgrade without rework.

## Positioning

Mobile and desktop in one consistent set: touch-first components (such as `ActionSheet`, `WheelPicker`, `PullToRefresh` and `BottomNavigation`) alongside desktop ones (such as `DataTable` and `VirtualizedDataTable`).

## Operating Context

- Published to npm. Releases are automated from conventional commits on `main`.
- A separate docs and demo site in `my-ui-pages/` consumes the library and is published to GitHub Pages. Its prop tables are generated from the library's types and JSDoc.

## Capabilities and Constraints

- Peer dependencies: React 18 or later, `@headlessui/react`, `tailwind-merge`, and optionally `react-window` for `VirtualizedDataTable`.
- Apps can rebrand by overriding the `--ui-*` CSS variables in `src/styles/tokens.css`.
- Public API stability is required: existing props, exports and `--ui-*` token names keep working. Breaking changes ship only in a major version.
- Light and dark parity is required: every component works fully in both modes.

## Brand Commitments

- Package name: `@pk-design/react-tailwind`.
- The current default look, with its blue primary and neutral styling, stays the default that existing apps see after an upgrade.

## Evidence on Hand

- Live documentation and demos: https://prabhukathiresan.github.io/react-tailwind/
- The docs home page (`my-ui-pages/src/pages/Home.tsx`) states a component count (computed from the docs menu), gzipped sizes for Button and DataTable (peer dependencies excluded) and a rounded test count. Sizes and tests were measured in December 2026; measure again before changing them.
- No testimonials, case studies or adoption figures are on hand. Do not invent them.

## Product Principles

1. Serve real app needs first: the author's own apps decide what the library needs.
2. Treat phone and desktop as equals.
3. An upgrade should never surprise an existing app, in API or in appearance.
4. Accessibility and dark mode are part of a finished component, not follow-up work.

## Accessibility & Inclusion

WCAG AA is the required standard, including 4.5:1 contrast for normal text, full keyboard use and visible focus.
