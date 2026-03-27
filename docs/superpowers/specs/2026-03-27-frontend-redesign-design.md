# BetSmoke Frontend Redesign — Design Spec

> Visual overhaul of the BetSmoke frontend. New design system (colors, typography, glass components, light/dark theming) applied to all existing pages. Zero content or functionality changes.

## Approach

**Hybrid — Thin Foundation + Progressive Reskin (Approach C)**

Build a minimal design foundation (theme context, CSS custom properties, font imports, glass utility classes), then reskin pages one at a time starting with Fixtures as the reference implementation. Each subsequent page follows the patterns established by earlier pages.

## Design Decisions

| Decision | Choice |
|----------|--------|
| Color palette | Slate base + Blue 500 accent |
| Typography | Space Grotesk (headings/display) + Inter (body/UI) |
| Theme mode | Light/dark toggle with localStorage persistence |
| Layout density | Balanced — comfortable spacing with good data density |
| Component style | Glass/frosted containers (backdrop-filter blur) |
| Navigation | Horizontal top bar (upgraded, sticky, glass background) |
| Content changes | None — every word preserved |

## 1. Design Foundation

### ThemeContext

A React context providing theme state and toggle:

- **State:** `theme` — `"light"` or `"dark"`
- **Method:** `toggleTheme()` — toggles between light and dark
- **Persistence:** Saves to `localStorage` key `betsmoke_theme`
- **Default:** Checks `localStorage` first, then `prefers-color-scheme` media query, falls back to `"dark"`
- **DOM effect:** Sets `data-theme="light"` or `data-theme="dark"` on `<html>` element

### CSS Custom Properties

Defined in `index.css` under `[data-theme="light"]` and `[data-theme="dark"]` selectors.

**Surface colors:**

| Token | Light | Dark |
|-------|-------|------|
| `--bg-primary` | `#f8fafc` (slate-50) | `#0f172a` (slate-900) |
| `--bg-secondary` | `#ffffff` | `#1e293b` (slate-800) |
| `--bg-tertiary` | `#f1f5f9` (slate-100) | `#334155` (slate-700) |

**Text colors:**

| Token | Light | Dark |
|-------|-------|------|
| `--text-primary` | `#0f172a` | `#f1f5f9` |
| `--text-secondary` | `#475569` (slate-600) | `#94a3b8` (slate-400) |
| `--text-muted` | `#94a3b8` | `#64748b` |

**Accent colors:**

| Token | Light | Dark |
|-------|-------|------|
| `--accent` | `#2563eb` (blue-600) | `#3b82f6` (blue-500) |
| `--accent-hover` | `#1d4ed8` (blue-700) | `#60a5fa` (blue-400) |
| `--accent-muted` | `#eff6ff` (blue-50) | `#1e3a5f` |

**Glass properties:**

| Token | Light | Dark |
|-------|-------|------|
| `--glass-bg` | `rgba(255,255,255,0.7)` | `rgba(30,41,59,0.6)` |
| `--glass-border` | `rgba(226,232,240,0.8)` | `rgba(51,65,85,0.5)` |
| `--glass-blur` | `12px` | `12px` |

**Semantic colors:**

| Token | Light | Dark |
|-------|-------|------|
| `--success` | `#059669` (emerald-600) | `#10b981` (emerald-500) |
| `--success-muted` | `#ecfdf5` | `rgba(16,185,129,0.15)` |
| `--danger` | `#dc2626` (red-600) | `#ef4444` (red-500) |
| `--danger-muted` | `#fef2f2` | `rgba(239,68,68,0.15)` |
| `--warning` | `#d97706` (amber-600) | `#f59e0b` (amber-500) |
| `--warning-muted` | `#fffbeb` | `rgba(245,158,11,0.15)` |

### Typography

**Font imports:** Google Fonts — Space Grotesk (weights 500, 600, 700) and Inter (weights 400, 500, 600).

**CSS variables:**

```
--font-display: 'Space Grotesk', sans-serif
--font-body: 'Inter', sans-serif
```

**Application rules:**

- `body` — `var(--font-body)`, 400 weight, `var(--text-primary)`
- `h1` — `var(--font-display)`, 700 weight, letter-spacing `-0.5px`
- `h2` — `var(--font-display)`, 700 weight, letter-spacing `-0.3px`
- `h3` — `var(--font-display)`, 600 weight
- All headings use `var(--text-primary)`
- Labels, captions, metadata — `var(--font-body)`, `var(--text-muted)`, uppercase where appropriate

### Tailwind Integration

The existing codebase uses Tailwind CSS 4 utility classes throughout. We keep Tailwind and extend it:

- **CSS custom properties** are defined in `index.css` and consumed via Tailwind's arbitrary value syntax (e.g., `bg-[var(--bg-primary)]`, `text-[var(--text-secondary)]`).
- **Tailwind's built-in color classes** (e.g., `bg-gray-800`, `text-amber-500`) are replaced with theme-aware custom property references as each page is reskinned.
- **New utility classes** (`.glass`, button variants, badge variants) are defined in `index.css` using `@layer components` so they coexist cleanly with Tailwind utilities.
- This is a progressive migration — pages use custom properties once reskinned, unreached pages continue working with old Tailwind classes until their turn.

### Glass Utility Class

```css
@layer components {
  .glass {
    background: var(--glass-bg);
    backdrop-filter: blur(var(--glass-blur));
    -webkit-backdrop-filter: blur(var(--glass-blur));
    border: 1px solid var(--glass-border);
    border-radius: 12px;
  }
}
```

Light mode also gets a subtle shadow: `box-shadow: 0 1px 3px rgba(0,0,0,0.06)`.

## 2. Component Patterns

### Cards

All data containers (fixture cards, note cards, stats boxes) use the `.glass` base. Consistent `border-radius: 12px`, padding `16px-20px`. Hover state adds a subtle border brightness shift (`--glass-border` lightens). No shadows in dark mode; light mode gets `box-shadow: 0 1px 3px rgba(0,0,0,0.06)`.

### Buttons

| Type | Background | Text | Border |
|------|-----------|------|--------|
| Primary | `var(--accent)` | white | none |
| Secondary | `var(--glass-bg)` | `var(--accent)` | `var(--glass-border)` |
| Ghost | transparent | `var(--text-secondary)` | none |

All buttons: `border-radius: 8px`, `font-family: var(--font-body)`, `font-weight: 500`. Primary hover darkens background. Ghost hover reveals `var(--bg-tertiary)`.

### Inputs

Background: `var(--bg-tertiary)`. Border: `1px solid var(--glass-border)`. Border-radius: `8px`. Focus state: `ring-2` in `var(--accent)`. Applied consistently across all forms (login, register, notes editor, search, account settings).

### Badges / Pills

Small, `border-radius: 9999px` (full rounding).

| Badge | Background | Text | Extra |
|-------|-----------|------|-------|
| LIVE | `var(--success)` | white | pulse animation |
| FT / AET | `var(--bg-tertiary)` | `var(--text-muted)` | — |
| League tags | `var(--accent-muted)` | `var(--accent)` | — |

### Odds Boxes

Grid of glass mini-cards. Structure per box:
- Top: label (uppercase, 10px, `var(--text-muted)`, `var(--font-body)`)
- Bottom: odds value (16px, `var(--font-display)`, semibold)
- Favorite: highlighted with `var(--accent)` text

### Tables (Standings, Stats)

- Horizontal lines only (no vertical borders)
- Alternating row tint: `var(--bg-tertiary)` at 50% opacity
- Header row: `var(--font-display)`, 12px, uppercase, `var(--text-muted)`
- Data cells: `var(--font-body)`, `var(--text-primary)`

### Accordions / Collapsibles

Glass container for the group. Each section header is a clickable row with text + chevron icon. Smooth height transition on open/close. Open section content has `var(--bg-primary)` background.

## 3. Navigation Redesign

### Structure (Unchanged)

Same horizontal top bar. Same links. Same admin dropdown logic. Same mobile hamburger pattern.

### Visual Treatment

- **Container:** `position: sticky; top: 0; z-index: 50`. Glass background with stronger blur (`16px`). Slightly more transparent than cards so content peeks through on scroll.
- **Left:** "BetSmoke" wordmark in Space Grotesk 700, `var(--text-primary)`. Text only, no logo image.
- **Nav links:** Fixtures, Teams, Competitions, Notes (if logged in). Active = `var(--accent)` text + 2px bottom indicator. Hover = `var(--text-primary)`. Inactive = `var(--text-secondary)`.
- **Right side:** Theme toggle (sun/moon icon, ghost button) + auth controls. Logged out: Login (ghost) + Register (primary). Logged in: email dropdown trigger → settings, admin (if applicable), logout.
- **Mobile (< 768px):** Hamburger icon opens full-height slide-in panel with glass background, stacked nav links, theme toggle.

## 4. Page Reskin Order

All pages get the new foundation applied. No content changes — every word, data point, and feature stays.

| Order | Page | Notes |
|-------|------|-------|
| 1 | Layout shell | Navbar + page wrapper. Transforms every page's frame immediately. |
| 2 | Fixtures list | Most-visited page. Reference implementation for cards, badges, date nav. |
| 3 | FixtureDetail | Most complex (3486 lines). Odds tables, stats, lineups, events, predictions, weather. Reskin section by section, same structure. |
| 4 | Login / Register | Simple forms. Centered glass card. Quick wins. |
| 5 | Home | Landing page + authenticated dashboard. Glass hero, feature cards. |
| 6 | Notes + NoteDetail | Glass cards with drag-and-drop preserved. Note editor in glass container. |
| 7 | Account Settings | Form-heavy, straightforward input + card patterns. |
| 8 | Model Performance + Model Architecture | Stats/data pages. Glass containers for data sections. |
| 9 | Remaining pages | TeamDetail, Teams, Competitions, ForgotPassword, ResetPassword. Follow established patterns. |

**FixtureDetail constraint:** Reskin only. No decomposition of the 3486-line file in Phase 1. Component extraction is a Phase 2 code quality task.

## 5. Scope Boundaries

### In Scope (Phase 1 — Redesign)

- ThemeContext with light/dark toggle and localStorage persistence
- CSS custom properties for all design tokens
- Google Fonts import (Space Grotesk + Inter)
- Glass utility classes and component pattern styles
- Reskin of all 16 page components and all shared components
- Updated Navbar with glass treatment and theme toggle
- Mobile responsive behavior (preserved, not redesigned)

### Out of Scope (Phase 2 — Code Quality & Features)

- Content changes of any kind
- Component decomposition (including FixtureDetail)
- New features or pages
- Backend / API changes
- Routing changes
- New dependency additions (beyond font imports)
- Animation overhaul (only new: LIVE badge pulse)
- Automated testing
