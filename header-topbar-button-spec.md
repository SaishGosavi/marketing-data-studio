# Top bar & toolbar buttons — reuse spec (pixel reference)

Use this document in another Cursor window or project to recreate the **Intelligent Decision Studio** header: **dark 50px nav row**, **light 49px toolbar row**, and the **pill / split / outline / brand** button styles from `src/components/layout/Header.tsx`.

**Source of truth in this repo:** `src/components/layout/Header.tsx`  
**Design tokens:** `src/index.css` (`:root` SLDS-style variables)

---

## 1. Layout & measurements

| Region | Height | Background | Border |
|--------|--------|------------|--------|
| Row 1 — Nav | **50px** | `var(--slds-g-color-surface-container-inverse-1)` (`#032d60`) | Vertical dividers: `1px solid var(--slds-g-color-surface-container-inverse-2)` |
| Row 2 — Toolbar | **49px** | `var(--slds-g-color-surface-container-1)` (white) | Bottom: `1px solid var(--slds-g-color-border-1)` |

- **Toolbar** horizontal padding: `px-[var(--slds-g-spacing-4)]` (16px).
- **Icon buttons** in toolbar: **32×32px**, pill/circle radius via `var(--slds-g-radius-border-circle)` (9999px).
- **Text action buttons** (Activate, Save, primary split): **height 32px**, horizontal padding `var(--slds-g-spacing-4)`.
- **Typography:** `fontFamily: 'var(--slds-g-font-family-base)'` on the `<header>`.
- **Nav labels:** `fontSize: var(--slds-g-font-size-base)` (13px), `lineHeight: 18px`, inverse text color.
- **Toolbar button labels:** `fontSize: var(--slds-g-font-scale-1)` (14px), `fontWeight: 590`, `lineHeight: 19px`.

---

## 2. CSS variables (copy into `:root` for pixel match)

Without these, the components below will not match. Taken from `src/index.css`.

```css
:root {
  /* Colors */
  --slds-g-color-surface-container-1: #ffffff;
  --slds-g-color-surface-container-inverse-1: #032d60;
  --slds-g-color-surface-container-inverse-2: #03234d;
  --slds-g-color-on-surface-1: #181818;
  --slds-g-color-on-surface-inverse-1: #ffffff;
  --slds-g-color-border-1: #c9c9c9;
  --slds-g-color-border-2: #5c5c5c;
  --slds-g-color-accent-container-1: #066afe;
  --slds-g-color-accent-2: #0250d9;

  /* Spacing */
  --slds-g-spacing-2: 8px;
  --slds-g-spacing-3: 12px;
  --slds-g-spacing-4: 16px;

  /* Typography */
  --slds-g-font-family-base: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'SF Pro Text', Helvetica, Arial, sans-serif;
  --slds-g-font-size-base: 13px;
  --slds-g-font-scale-1: 14px;

  /* Radius */
  --slds-g-radius-border-circle: 9999px;
}
```

**Hover tints used in toolbar:** `#f3f3f3` (neutral), `#eef4ff` (accent-tint on outline/primary-outline actions).

---

## 3. Dependencies

- **React**
- **Tailwind CSS** (for `className` utilities like `flex`, `h-[50px]`, etc.)
- **`lucide-react`** for icons (swap icons as needed)
- **`cn`** helper — same as `src/lib/utils.ts` (`clsx` + `tailwind-merge`)

```ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

---

## 4. Button & nav primitives (copy as one module)

These are the **exact** subcomponents from `Header.tsx` (lines 350–478). Export them from e.g. `StudioChromeButtons.tsx` and compose your own top bar.

```tsx
import type { ReactNode } from 'react'
import { cn } from './lib/utils' // adjust path

/* ── Nav row: section with left border (divider) ── */
export function NavItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'flex items-center px-[var(--slds-g-spacing-4)] shrink-0 cursor-pointer hover:bg-white/10 transition-colors',
        className
      )}
      style={{ borderLeft: '1px solid var(--slds-g-color-surface-container-inverse-2)' }}
    >
      {children}
    </div>
  )
}

/* ── Toolbar: single circular icon button ── */
export function PillIconButton({
  children,
  title,
  onClick,
}: {
  children: ReactNode
  title?: string
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="flex items-center justify-center h-[32px] w-[32px] transition-colors hover:bg-[#f3f3f3]"
      style={{
        border: '1px solid var(--slds-g-color-border-2)',
        borderRadius: 'var(--slds-g-radius-border-circle)',
        backgroundColor: 'var(--slds-g-color-surface-container-1)',
        color: 'var(--slds-g-color-on-surface-1)',
      }}
    >
      {children}
    </button>
  )
}

/* ── Toolbar: grouped icon buttons (shared outer pill border) ── */
export function PillButtonGroup({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex items-center"
      style={{ border: '1px solid var(--slds-g-color-border-2)', borderRadius: 'var(--slds-g-radius-border-circle)' }}
    >
      {children}
    </div>
  )
}

export function PillGroupButton({
  children,
  title,
  isFirst,
  isLast,
  onClick,
}: {
  children: ReactNode
  title?: string
  isFirst?: boolean
  isLast?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={cn(
        'flex items-center justify-center h-[32px] w-[32px] transition-colors hover:bg-[#f3f3f3] -mr-px last:mr-0',
        isFirst && 'rounded-l-full',
        isLast && 'rounded-r-full',
        !isFirst && 'border-l border-[var(--slds-g-color-border-2)]'
      )}
      style={{
        backgroundColor: 'var(--slds-g-color-surface-container-1)',
        color: 'var(--slds-g-color-on-surface-1)',
        overflow: 'hidden',
      }}
    >
      {children}
    </button>
  )
}

/* ── Toolbar: outline pill (e.g. Activate) ── */
export function OutlineButton({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center h-[32px] px-[var(--slds-g-spacing-4)] transition-colors hover:bg-[#eef4ff]"
      style={{
        fontSize: 'var(--slds-g-font-scale-1)',
        fontWeight: 590,
        color: 'var(--slds-g-color-accent-2)',
        border: '1px solid var(--slds-g-color-border-2)',
        borderRadius: 'var(--slds-g-radius-border-circle)',
        backgroundColor: 'var(--slds-g-color-surface-container-1)',
        lineHeight: '19px',
      }}
    >
      {children}
    </button>
  )
}

/* ── Toolbar: solid brand (e.g. Save) ── */
export function BrandButton({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center h-[32px] px-[var(--slds-g-spacing-4)] transition-colors hover:opacity-90"
      style={{
        fontSize: 'var(--slds-g-font-scale-1)',
        fontWeight: 590,
        color: 'white',
        backgroundColor: 'var(--slds-g-color-accent-container-1)',
        borderRadius: 'var(--slds-g-radius-border-circle)',
        border: 'none',
        lineHeight: '19px',
      }}
    >
      {children}
    </button>
  )
}
```

---

## 5. Split primary action (Run / Simulate)

In this app the split control is labeled **Simulate** + chevron; for **Marketing Data Studio** use the same styles with label **Run**.

**Left segment:** rounded left only, `borderRight: 'none'`, icon + label.  
**Right segment:** fixed width **28px**, rounded right only, chevron only.

```tsx
import { Play, ChevronDown } from 'lucide-react'

// Example: wire onClick / dropdown to your app
export function RunSplitButton({
  onPrimaryClick,
  onToggleMenu,
  menuOpen,
}: {
  onPrimaryClick: () => void
  onToggleMenu: () => void
  menuOpen: boolean
}) {
  return (
    <div className="relative flex">
      <button
        type="button"
        onClick={onPrimaryClick}
        className="flex items-center gap-[var(--slds-g-spacing-2)] h-[32px] px-[var(--slds-g-spacing-4)] transition-colors hover:bg-[#eef4ff]"
        style={{
          fontSize: 'var(--slds-g-font-scale-1)',
          fontWeight: 590,
          color: 'var(--slds-g-color-accent-2)',
          border: '1px solid var(--slds-g-color-border-2)',
          borderRadius: '9999px 0 0 9999px',
          borderRight: 'none',
          backgroundColor: 'var(--slds-g-color-surface-container-1)',
          lineHeight: '19px',
        }}
      >
        <Play className="h-3.5 w-3.5" />
        Run
      </button>
      <button
        type="button"
        onClick={onToggleMenu}
        className="flex items-center justify-center h-[32px] w-[28px] transition-colors hover:bg-[#eef4ff]"
        style={{
          border: '1px solid var(--slds-g-color-border-2)',
          borderRadius: '0 9999px 9999px 0',
          backgroundColor: 'var(--slds-g-color-surface-container-1)',
          color: 'var(--slds-g-color-accent-2)',
        }}
        aria-label="Run options"
        aria-expanded={menuOpen}
      >
        <ChevronDown className="h-3 w-3" />
      </button>
    </div>
  )
}
```

Icons in toolbar groups use **`h-3.5 w-3.5`** (14px) unless otherwise noted.

---

## 6. Full two-row shell (minimal example)

Drop-in structure matching heights and colors. Replace the center of row 1 with **breadcrumbs** for Marketing Data Studio.

```tsx
import { ArrowLeft, HelpCircle, Settings } from 'lucide-react'
import {
  NavItem,
  PillIconButton,
  OutlineButton,
  BrandButton,
  RunSplitButton,
} from './StudioChromeButtons' // your file

export function StudioChromeHeader() {
  return (
    <header className="shrink-0 flex flex-col" style={{ fontFamily: 'var(--slds-g-font-family-base)' }}>
      {/* Row 1 — dark nav */}
      <div
        className="flex items-stretch h-[50px] shrink-0"
        style={{ backgroundColor: 'var(--slds-g-color-surface-container-inverse-1)' }}
      >
        <NavItem>
          <ArrowLeft className="h-4 w-4" style={{ color: 'var(--slds-g-color-on-surface-inverse-1)' }} />
        </NavItem>

        <NavItem className="gap-[var(--slds-g-spacing-3)] min-w-0 flex-1">
          <span
            className="truncate"
            style={{
              color: 'var(--slds-g-color-on-surface-inverse-1)',
              fontSize: 'var(--slds-g-font-size-base)',
              lineHeight: '18px',
            }}
          >
            <span style={{ opacity: 0.85 }}>Marketing Data Studio</span>
            <span style={{ opacity: 0.5 }}> / </span>
            <span>Untitled Automation</span>
          </span>
        </NavItem>

        <NavItem className="gap-[var(--slds-g-spacing-2)]">
          <Settings className="h-4 w-4 shrink-0" style={{ color: 'var(--slds-g-color-on-surface-inverse-1)' }} />
        </NavItem>

        <NavItem className="gap-[var(--slds-g-spacing-2)]">
          <HelpCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--slds-g-color-on-surface-inverse-1)' }} />
          <span
            className="whitespace-nowrap"
            style={{
              color: 'var(--slds-g-color-on-surface-inverse-1)',
              fontSize: 'var(--slds-g-font-size-base)',
              lineHeight: '18px',
            }}
          >
            Help
          </span>
        </NavItem>
      </div>

      {/* Row 2 — toolbar (optional: omit left tools if not needed) */}
      <div
        className="flex items-center justify-end h-[49px] shrink-0 px-[var(--slds-g-spacing-4)]"
        style={{
          backgroundColor: 'var(--slds-g-color-surface-container-1)',
          borderBottom: '1px solid var(--slds-g-color-border-1)',
        }}
      >
        <div className="flex items-center gap-[var(--slds-g-spacing-2)]">
          <RunSplitButton onPrimaryClick={() => {}} onToggleMenu={() => {}} menuOpen={false} />
          <OutlineButton onClick={() => {}}>Activate</OutlineButton>
          <BrandButton onClick={() => {}}>Save</BrandButton>
        </div>
      </div>
    </header>
  )
}
```

**Note:** In the full app, row 1 also includes version/mode dropdowns and a **Builder** title; row 2 includes undo/redo, cut/copy/paste groups, panel toggle, agent icon, and the **Simulate** split — see `Header.tsx` for the complete composition.

---

## 7. Dropdown menus (pixel hints)

Popovers in `Header.tsx` use:

- Background: `var(--slds-g-color-surface-container-1)`
- Border: `1px solid var(--slds-g-color-border-1)`
- Item hover: `hover:bg-[#f3f3f3]`
- Item text: `var(--slds-g-color-on-surface-1)`, `fontSize: var(--slds-g-font-size-base)`
- Shadow: `shadow-lg` (Tailwind)

---

## 8. Checklist for “pixel perfect” in another project

1. Add **§2 CSS variables** to global CSS (`:root`).
2. Use **`cn`** from `clsx` + `tailwind-merge`.
3. Keep **50px / 49px** row heights and **32px** control height.
4. Do not substitute **shadcn `Button`** for **BrandButton / OutlineButton** unless you match the inline styles above — variants differ.
5. **NavItem** first cell: in the repo, back uses **NavItem** which still applies **border-left**; the first column’s left border is intentional for alignment with dividers.

---

## 9. File map in this repository

| Piece | Path |
|--------|------|
| Full header + logic | `src/components/layout/Header.tsx` |
| Tokens | `src/index.css` (`:root`) |
| `cn` | `src/lib/utils.ts` |
| Generic shadcn button (different styling) | `src/components/ui/button.tsx` |
