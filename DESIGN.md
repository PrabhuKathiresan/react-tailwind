---
name: '@pk-design/react-tailwind'
description: A familiar, dependable set of React and Tailwind components for phone and desktop.
colors:
  primary: '#2563eb'
  primary-hover: '#1d4ed8'
  primary-fg: '#1d4ed8'
  primary-subtle: '#eff6ff'
  danger: '#dc2626'
  danger-hover: '#b91c1c'
  danger-fg: '#991b1b'
  danger-subtle: '#fef2f2'
  success: '#16a34a'
  success-fg: '#15803d'
  success-subtle: '#f0fdf4'
  warning: '#d97706'
  warning-fg: '#92400e'
  warning-subtle: '#fffbeb'
  info: '#2563eb'
  info-fg: '#1d4ed8'
  info-subtle: '#eff6ff'
  focus-ring: '#2563eb'
  fg: '#111827'
  subtle: '#4b5563'
  muted: '#6b7280'
  error: '#b91c1c'
  line: '#e5e7eb'
  line-muted: '#f3f4f6'
  canvas: '#f9fafb'
  surface: '#ffffff'
  surface-raised: '#ffffff'
  surface-muted: '#f9fafb'
  surface-sunken: '#f3f4f6'
  field: '#ffffff'
typography:
  headline:
    fontSize: '1.875rem'
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontSize: '1.25rem'
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.75
  body-sm:
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.714
  label:
    fontSize: '0.875rem'
    fontWeight: 500
    lineHeight: 1.429
  caption:
    fontSize: '0.75rem'
    fontWeight: 500
    lineHeight: 1.333
rounded:
  sm: '4px'
  md: '6px'
  lg: '8px'
  xl: '12px'
  2xl: '16px'
  full: '9999px'
spacing:
  xs: '4px'
  sm: '8px'
  md: '16px'
  lg: '24px'
  xl: '32px'
  2xl: '48px'
components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '#ffffff'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: '6px 16px'
    height: '36px'
  button-primary-hover:
    backgroundColor: '{colors.primary-hover}'
  button-secondary:
    backgroundColor: '#e5e7eb'
    textColor: '#1f2937'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: '6px 16px'
    height: '36px'
  button-danger:
    backgroundColor: '{colors.danger}'
    textColor: '#ffffff'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    padding: '6px 16px'
    height: '36px'
  button-danger-hover:
    backgroundColor: '{colors.danger-hover}'
  input:
    backgroundColor: '{colors.field}'
    textColor: '{colors.fg}'
    rounded: '{rounded.lg}'
    padding: '8px 14px'
  input-disabled:
    backgroundColor: '{colors.surface-sunken}'
    textColor: '{colors.muted}'
  input-read-only:
    backgroundColor: '{colors.surface-muted}'
    textColor: '{colors.fg}'
  card:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.xl}'
    padding: '24px'
  chip:
    backgroundColor: '#f3f4f6'
    textColor: '#374151'
    typography: '{typography.caption}'
    rounded: '{rounded.full}'
    padding: '0 10px'
    height: '24px'
  chip-selected:
    backgroundColor: '{colors.info-subtle}'
    textColor: '{colors.info-fg}'
  badge-info:
    backgroundColor: '{colors.info-subtle}'
    textColor: '{colors.info-fg}'
    typography: '{typography.caption}'
    rounded: '{rounded.md}'
    padding: '4px 12px'
  menu:
    backgroundColor: '{colors.surface-raised}'
    rounded: '{rounded.xl}'
    padding: '6px'
  menu-item-selected:
    backgroundColor: '{colors.primary-subtle}'
    textColor: '{colors.primary-fg}'
    rounded: '{rounded.lg}'
    padding: '6px 10px'
---

# Design System: @pk-design/react-tailwind

## Overview

**Creative North Star: "The Well-Kept Toolbox"**

Every piece is familiar, reliable and in its place. A button looks like a button, a field looks like a field, and each sits comfortably beside the others. The library is picked up across many apps, so its look stays quiet enough to belong in all of them.

Cool gray neutrals do most of the work, one blue marks the main action and the current choice, and green, amber and red report status. Surfaces are flat and outlined. Depth is kept for things that float above the page. Touch and pointer get the same components, with larger hidden tap areas on touch screens instead of larger visuals.

Components rule out decorative gradients and playful or bouncy motion.

**Key Characteristics:**

- Neutral surfaces with a single blue accent
- Flat and outlined at rest, with shadows for floating layers
- Compact controls with 44px tap areas on touch screens
- Short, functional motion
- Light and dark modes driven by the same theme names

## Colors

A cool gray base with one clear blue and three status hues. The frontmatter holds the light values. `src/styles/tokens.css` is the source for both modes, and the names below are its Tailwind theme names (`bg-primary`, `text-fg`, `border-line`).

### Primary

- **Toolbox Blue** (#2563eb, `primary`): primary buttons, selected tabs and the focus ring (`focus-ring`). It deepens to #1d4ed8 on hover (`primary-hover`).
- **Blue Tint** (#eff6ff, `primary-subtle`): the fill behind a selected menu item, paired with `primary-fg` text.

### Status

Each status has a solid color, a readable text color (`-fg`) and a pale fill (`-subtle`).

- **Stop Red** (#dc2626, `danger`): destructive actions and errors.
- **Go Green** (#16a34a, `success`): completed or healthy states.
- **Caution Amber** (#d97706, `warning`): states that need attention.
- **Info** (#2563eb, `info`): the same blue as primary by default, with its own token so an app can separate them.

### Neutral

- **Ink** (#111827, `fg`): headings and body text.
- **Slate** (#4b5563, `subtle`): labels and supporting copy.
- **Pencil** (#6b7280, `muted`): hints, captions and placeholders.
- **Hairline** (#e5e7eb, `line`) and **Faint Hairline** (#f3f4f6, `line-muted`): container outlines and dividers.
- **Canvas** (#f9fafb, `canvas`): the page behind everything.
- **Surface** (#ffffff, `surface`): cards, tables and page sections.
- **Raised Surface** (#ffffff, `surface-raised`): drawers, dialogs, menus and popovers.
- **Muted Surface** (#f9fafb, `surface-muted`): table headers, quiet strips and read-only fields.
- **Sunken Surface** (#f3f4f6, `surface-sunken`): tracks and disabled fields.
- **Field** (#ffffff, `field`): editable fields and selects.

### Dark mode

Applied by a `.dark` class. Layers get lighter as they rise.

| Theme name       | Dark value |
| ---------------- | ---------- |
| `canvas`         | #030712    |
| `surface`        | #111827    |
| `surface-muted`  | #18202f    |
| `surface-raised` | #1f2937    |
| `surface-sunken` | #2b3544    |
| `field`          | #374151    |
| `line`           | #374151    |
| `fg`             | #f3f4f6    |
| `subtle`         | #d1d5db    |
| `muted`          | #a7aeba    |
| `primary`        | #2c6cee    |
| `primary-fg`     | #93c5fd    |
| `primary-subtle` | #172554    |
| `danger`         | #dc2626    |
| `success`        | #22c55e    |
| `warning`        | #f59e0b    |

### Named Rules

**The Theme Name Rule.** New work uses theme names, not raw shades. A theme name follows dark mode and an app's rebrand; `blue-600` follows neither. Some existing components still use raw shades, and they are not a pattern to copy.

**The Role Rule.** Choose a background by where it sits, not by its shade. `surface` and `surface-raised` match in light mode and differ in dark.

## Typography

**Font:** inherited from the app. The library sets no font family, so text uses whatever the app provides, or Tailwind's system sans stack by default.

**Character:** plain and compact. Weight does more than size: medium for controls, semibold for titles, bold for the top heading.

### Hierarchy

- **Headline** (700, 1.875rem, 1.2): level 1 headings. Level 2 steps down to 1.5rem at 600.
- **Title** (600, 1.25rem, 1.4): level 3 headings. `Card.Title` uses 1.125rem at 600 with slightly tight tracking (-0.025em).
- **Body** (400, 1rem, 1.75): reading text at `BodyText` size `md`.
- **Small Body** (400, 0.875rem, 1.714): supporting text at `BodyText` size `sm`.
- **Label** (500, 0.875rem, 1.429): buttons, tabs and menu controls.
- **Caption** (500, 0.75rem, 1.333): badges, small chips and compact metadata.

### Named Rules

**The 16px Field Rule.** Text typed into a field is 16px below 768px, at every field size. Smaller text makes iOS Safari zoom the page on focus.

## Layout

Spacing follows a 4px base. `Flex` and `Grid` expose it as named gaps: 4, 8, 16, 24, 32 and 48px (`xs` to `2xl`). Inside controls, 4 to 12px gaps are the norm.

- **Breakpoints:** 640, 768, 1024, 1280 and 1536px (`sm` to `2xl`), mobile first.
- **Grid:** 12 columns. Column presets start at one column on phones and add more as the screen widens, except the 12-column preset, which stays at 12.
- **Card padding:** 20px on phones and 24px from 640px, or 12px and 16px when compact.
- **Device edges:** bars and drawers at the screen edge add the safe-area inset.

## Elevation & Depth

Flat by default. Borders and background tones separate things on the page, and larger shadows belong to layers above it. In dark mode, lighter surfaces show height, because shadows barely read.

### Shadow Vocabulary

- **Field** (`0 1px rgb(0 0 0 / 0.05)`): a faint edge under every text field.
- **Control** (`0 1px 2px 0 rgb(0 0 0 / 0.05)`): solid buttons, removed on hover. The filled secondary button has none.
- **Handle** (`0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`): draggable slider thumbs and the opt-in elevated card.
- **Float** (`0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`): menus, select lists, floating buttons and bottom bars.
- **Overlay** (`0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)`): drawers and dialogs.

### Named Rules

**The Floats Cast Shadow Rule.** If it sits on the page, give it a border. If it floats above the page, give it a shadow. A clickable card may lift on hover, but it rests flat.

## Shapes

Corners are gently rounded and grow with the size of the piece. These are Tailwind's radius names, which the components use. The `--ui-radius-*` variables in `tokens.css` use different values for the same names, and no component reads them.

- **4 to 8px:** buttons, by size: 4px for extra small and small, 6px for medium, 8px for large.
- **8px:** text fields, and items inside a menu.
- **12px:** cards and menus.
- **16px:** centered dialogs and the open edge of drawers. Bottom sheets grow to 24px from 768px.
- **Full:** chips, status pills, floating buttons and drag handles.

Borders are 1px. Fields draw theirs as an inset outline, so focus can thicken it to 2px without moving the layout.

## Components

### Buttons

Compact, plain and clearly pressable.

- **Shape:** 6px corners at medium size, with a minimum height of 28, 32, 36 or 40px by size. A long label wraps and the button grows.
- **Variants:** solid (`default`), `outlined` and `plain`, each in primary, secondary, danger, success and warning.
- **Hover and press:** solid buttons darken, except warning, which lightens. Outlined colored buttons fill in, and plain buttons tint with their own text color. All shrink to 98% when pressed.
- **Focus:** a 2px outline, offset by 2px, on keyboard focus only.
- **Disabled and loading:** 50% opacity. A loading button shows a spinner and keeps keyboard focus.

### Chips

Small pills for a quick choice, 24 or 32px tall.

- **Unselected:** pale gray fill with dark gray text.
- **Selected:** info tint, info text, semibold, with a subtle ring. Selection is also announced to screen readers.

### Badges and Status Pills

Small labels that describe and don't act.

- **Badge:** 6px corners, a pale status fill and a 1px inset ring.
- **Status Pill:** fully rounded, with a status dot beside the text.

### Cards / Containers

Quiet, outlined containers.

- **Default:** `surface` fill, 1px `line` border, 12px corners and no shadow.
- **Other variants:** elevated, filled and ghost.
- **Clickable:** rises 2px on hover and gains a shadow.
- **Selected:** a 2px primary ring.

### Inputs / Fields

Clear boxes whose state shows in their background.

- **Editable:** `field` background and a 1px `line` outline.
- **Focus:** the outline becomes 2px in the focus color.
- **Error:** a red outline and ring.
- **Disabled:** `surface-sunken` with `muted` text.
- **Read-only:** `surface-muted` with full-strength text, so it reads as a value.

### Choosing Between Switchers

The job decides the component and its look.

- **RadioSwitch:** choose one value from two to four short options. One is always chosen, and one highlight slides between them.
- **Tabs and SwipeableTabs:** move between sections of content. An underline ties the label to the content below it.
- **ButtonGroup:** press tools in a toolbar. Each button stands alone, and several can be on at once. One that's on looks pressed in: the blue tint, blue text and a thin blue outline, never the solid fill of a main action.
- **SegmentedControl:** deprecated. Use RadioSwitch.

### Navigation

- **Tabs:** 14px medium labels. The selected tab has a 2px primary underline, a primary fill (`segmented`) or a dark fill (`solid`).
- **Bottom Navigation:** an icon above an 11px label on a bordered bar. The current item is blue and bold, with a line, pill or dot marker.

### Menus

Compact floating lists: 12px corners, a `line` border, the Float shadow, and 8px corners on each item. The selected item uses the blue tint.

### Drawers

One overlay that adapts to the screen. It opens from any edge or the center over a dimmed page, and bottom sheets have a drag handle.

## Do's and Don'ts

### Do:

- **Do** use theme names (`bg-surface`, `text-fg`, `border-line`, `bg-primary`) so dark mode and app rebrands carry through.
- **Do** keep text at 4.5:1 contrast or better in both modes.
- **Do** give every control a visible keyboard focus style, normally a 2px outline in `focus-ring`.
- **Do** give small controls a 44px tap area on touch screens without changing how they look.
- **Do** keep typed text at 16px below 768px.
- **Do** keep motion between 100 and 300ms with a smooth ease-out.

### Don't:

- **Don't** use decorative gradients, including gradient fills, gradient text and glows. The skeleton shimmer and the wheel picker's edge fades are functional and stay.
- **Don't** use playful or bouncy motion, including bounce and overshoot.
- **Don't** put a shadow on a resting card to separate it from the page. Use the 1px `line` border.
- **Don't** copy raw shades such as `blue-600` or `emerald-700` from older components into new work.
