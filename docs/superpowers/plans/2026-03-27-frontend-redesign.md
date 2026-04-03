# Frontend Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reskin the entire BetSmoke frontend with a new design system — slate+blue palette, Space Grotesk+Inter typography, glass/frosted components, and light/dark theming — while preserving every word of existing content and all functionality.

**Architecture:** Hybrid approach. Build a thin design foundation first (ThemeContext, CSS custom properties, font imports, glass utility classes), then progressively reskin pages one at a time. Tailwind CSS 4 is kept and extended with CSS custom properties consumed via arbitrary value syntax.

**Tech Stack:** React 19, Tailwind CSS 4, CSS custom properties, Google Fonts (Space Grotesk + Inter)

**Design Spec:** `docs/superpowers/specs/2026-03-27-frontend-redesign-design.md`

---

## File Map

### New Files
| File | Responsibility |
|------|---------------|
| `frontend/src/context/ThemeContext.jsx` | Theme state (light/dark), localStorage persistence, `data-theme` DOM attribute |

### Modified Files
| File | Changes |
|------|---------|
| `frontend/src/index.css` | Add Google Fonts import, CSS custom properties for both themes, glass utility class, component classes (buttons, badges, inputs), typography base rules |
| `frontend/src/main.jsx` | Wrap `<App>` in `<ThemeProvider>` |
| `frontend/src/components/Layout.jsx` | Replace hardcoded `bg-gray-900 text-gray-100` with theme-aware custom properties |
| `frontend/src/components/Navbar.jsx` | Glass background, sticky positioning, theme toggle button, Space Grotesk wordmark, updated link styles, updated mobile menu |
| `frontend/src/pages/Fixtures.jsx` | Replace all Tailwind color classes with theme-aware equivalents, apply glass cards, updated typography |
| `frontend/src/pages/FixtureDetail.jsx` | Same as Fixtures — replace color classes, glass containers, updated typography. Section-by-section reskin of this 3486-line file. No structural decomposition. |
| `frontend/src/pages/Login.jsx` | Glass card container, theme-aware inputs and buttons |
| `frontend/src/pages/Register.jsx` | Glass card container, theme-aware inputs and buttons |
| `frontend/src/pages/ForgotPassword.jsx` | Glass card container, theme-aware inputs and buttons |
| `frontend/src/pages/ResetPassword.jsx` | Glass card container, theme-aware inputs and buttons |
| `frontend/src/pages/Home.jsx` | Glass hero section, feature cards, theme-aware colors |
| `frontend/src/pages/Notes.jsx` | Glass cards, theme-aware note editor, preserved drag-and-drop |
| `frontend/src/pages/NoteDetail.jsx` | Glass card, theme-aware form elements |
| `frontend/src/pages/AccountSettings.jsx` | Glass card, theme-aware form elements |
| `frontend/src/pages/ModelPerformance.jsx` | Glass containers for stats sections, theme-aware tables |
| `frontend/src/pages/ModelArchitecture.jsx` | Glass containers, theme-aware content |
| `frontend/src/pages/TeamDetail.jsx` | Glass cards, theme-aware tables and data sections |
| `frontend/src/pages/Teams.jsx` | Theme-aware search and results |
| `frontend/src/pages/Competitions.jsx` | Theme-aware competition cards |
| `frontend/src/components/MatchPredictions.jsx` | Glass containers, theme-aware progress bars and stat displays |
| `frontend/src/components/FloatingNoteWidget.jsx` | Glass card, theme-aware form |
| `frontend/src/components/CupCompetition.jsx` | Glass containers, theme-aware fixture cards |
| `frontend/src/components/LeagueStandings.jsx` | Theme-aware table with updated header styling |
| `frontend/src/components/SquadRoster.jsx` | Theme-aware table and cards |
| `frontend/src/components/AppIcon.jsx` | Ensure icon colors use `currentColor` for theme compatibility |

---

## Task 1: Design Foundation — ThemeContext

**Files:**
- Create: `frontend/src/context/ThemeContext.jsx`
- Modify: `frontend/src/main.jsx`
- Modify: `frontend/src/App.jsx`

- [ ] **Step 1: Create ThemeContext**

Create `frontend/src/context/ThemeContext.jsx`:

```jsx
import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

const getInitialTheme = () => {
  // Check localStorage first
  const stored = localStorage.getItem('betsmoke_theme');
  if (stored === 'light' || stored === 'dark') return stored;

  // Check system preference
  if (window.matchMedia('(prefers-color-scheme: light)').matches) return 'light';

  // Default to dark
  return 'dark';
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(getInitialTheme);

  // Apply data-theme attribute to <html> whenever theme changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('betsmoke_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;
```

- [ ] **Step 2: Wrap App in ThemeProvider**

Modify `frontend/src/main.jsx` — wrap `<App>` in `<ThemeProvider>`:

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from './context/ThemeContext'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
```

- [ ] **Step 3: Verify theme toggle works**

Start the frontend dev server:
```bash
cd frontend && npm run dev
```

Open browser console and run:
```js
document.documentElement.getAttribute('data-theme')
```
Expected: `"dark"` (or `"light"` if system preference is light).

Toggle by clicking the toggle (once we add it to navbar) or manually in console:
```js
document.documentElement.setAttribute('data-theme', 'light')
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/context/ThemeContext.jsx frontend/src/main.jsx
git commit -m "feat: add ThemeContext with light/dark toggle and localStorage persistence"
```

---

## Task 2: Design Foundation — CSS Custom Properties & Typography

**Files:**
- Modify: `frontend/src/index.css`

- [ ] **Step 1: Replace index.css with full design foundation**

Replace the entire contents of `frontend/src/index.css` with:

```css
/* ============================================
   GOOGLE FONTS
   ============================================ */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap');

/* ============================================
   TAILWIND
   ============================================ */
@import "tailwindcss";

/* ============================================
   THEME: LIGHT MODE
   ============================================ */
[data-theme="light"] {
  /* Surface colors */
  --bg-primary: #f8fafc;
  --bg-secondary: #ffffff;
  --bg-tertiary: #f1f5f9;

  /* Text colors */
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-muted: #94a3b8;

  /* Accent */
  --accent: #2563eb;
  --accent-hover: #1d4ed8;
  --accent-muted: #eff6ff;

  /* Glass */
  --glass-bg: rgba(255, 255, 255, 0.7);
  --glass-border: rgba(226, 232, 240, 0.8);
  --glass-blur: 12px;
  --glass-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);

  /* Semantic */
  --success: #059669;
  --success-muted: #ecfdf5;
  --danger: #dc2626;
  --danger-muted: #fef2f2;
  --warning: #d97706;
  --warning-muted: #fffbeb;
}

/* ============================================
   THEME: DARK MODE
   ============================================ */
[data-theme="dark"] {
  /* Surface colors */
  --bg-primary: #0f172a;
  --bg-secondary: #1e293b;
  --bg-tertiary: #334155;

  /* Text colors */
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;

  /* Accent */
  --accent: #3b82f6;
  --accent-hover: #60a5fa;
  --accent-muted: #1e3a5f;

  /* Glass */
  --glass-bg: rgba(30, 41, 59, 0.6);
  --glass-border: rgba(51, 65, 85, 0.5);
  --glass-blur: 12px;
  --glass-shadow: none;

  /* Semantic */
  --success: #10b981;
  --success-muted: rgba(16, 185, 129, 0.15);
  --danger: #ef4444;
  --danger-muted: rgba(239, 68, 68, 0.15);
  --warning: #f59e0b;
  --warning-muted: rgba(245, 158, 11, 0.15);
}

/* ============================================
   TYPOGRAPHY VARIABLES
   ============================================ */
:root {
  --font-display: 'Space Grotesk', sans-serif;
  --font-body: 'Inter', sans-serif;
}

/* ============================================
   BASE STYLES
   ============================================ */
body {
  font-family: var(--font-body);
  background-color: var(--bg-primary);
  color: var(--text-primary);
  min-height: 100vh;
  transition: background-color 0.2s ease, color 0.2s ease;
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-display);
  color: var(--text-primary);
}

h1 { font-weight: 700; letter-spacing: -0.5px; }
h2 { font-weight: 700; letter-spacing: -0.3px; }
h3 { font-weight: 600; }

/* ============================================
   GLASS COMPONENT
   ============================================ */
@layer components {
  .glass {
    background: var(--glass-bg);
    backdrop-filter: blur(var(--glass-blur));
    -webkit-backdrop-filter: blur(var(--glass-blur));
    border: 1px solid var(--glass-border);
    border-radius: 12px;
    box-shadow: var(--glass-shadow);
  }

  .glass-nav {
    background: var(--glass-bg);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--glass-border);
    box-shadow: var(--glass-shadow);
  }
}

/* ============================================
   BUTTON COMPONENTS
   ============================================ */
@layer components {
  .btn {
    font-family: var(--font-body);
    font-weight: 500;
    border-radius: 8px;
    padding: 8px 16px;
    font-size: 14px;
    transition: all 0.15s ease;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }

  .btn-primary {
    background-color: var(--accent);
    color: #ffffff;
    border: none;
  }
  .btn-primary:hover {
    background-color: var(--accent-hover);
  }

  .btn-secondary {
    background: var(--glass-bg);
    color: var(--accent);
    border: 1px solid var(--glass-border);
    backdrop-filter: blur(var(--glass-blur));
    -webkit-backdrop-filter: blur(var(--glass-blur));
  }
  .btn-secondary:hover {
    border-color: var(--accent);
  }

  .btn-ghost {
    background: transparent;
    color: var(--text-secondary);
    border: none;
  }
  .btn-ghost:hover {
    background: var(--bg-tertiary);
    color: var(--text-primary);
  }
}

/* ============================================
   INPUT COMPONENTS
   ============================================ */
@layer components {
  .input {
    font-family: var(--font-body);
    background: var(--bg-tertiary);
    border: 1px solid var(--glass-border);
    border-radius: 8px;
    padding: 8px 12px;
    font-size: 14px;
    color: var(--text-primary);
    width: 100%;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .input:focus {
    outline: none;
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--accent-muted);
  }
  .input::placeholder {
    color: var(--text-muted);
  }
}

/* ============================================
   BADGE COMPONENTS
   ============================================ */
@layer components {
  .badge {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    padding: 2px 10px;
    border-radius: 9999px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .badge-live {
    background-color: var(--success);
    color: #ffffff;
    animation: pulse-live 2s infinite;
  }

  .badge-finished {
    background: var(--bg-tertiary);
    color: var(--text-muted);
  }

  .badge-accent {
    background: var(--accent-muted);
    color: var(--accent);
  }

  .badge-danger {
    background: var(--danger-muted);
    color: var(--danger);
  }

  .badge-warning {
    background: var(--warning-muted);
    color: var(--warning);
  }
}

/* ============================================
   TABLE STYLES
   ============================================ */
@layer components {
  .table-header {
    font-family: var(--font-display);
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--text-muted);
  }

  .table-row-alt:nth-child(even) {
    background: color-mix(in srgb, var(--bg-tertiary) 50%, transparent);
  }
}

/* ============================================
   ANIMATIONS
   ============================================ */
@keyframes pulse-live {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}
```

- [ ] **Step 2: Verify fonts load and themes apply**

Start the frontend dev server if not running:
```bash
cd frontend && npm run dev
```

Open browser, inspect any heading — it should render in Space Grotesk. Body text should be Inter.

Toggle theme via browser console:
```js
document.documentElement.setAttribute('data-theme', 'light')
```
Background should change to `#f8fafc`. Switch back:
```js
document.documentElement.setAttribute('data-theme', 'dark')
```
Background should change to `#0f172a`.

Note: existing pages will still show hardcoded Tailwind gray classes. That's expected — they'll be updated in later tasks.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/index.css
git commit -m "feat: add design tokens, glass utilities, component classes, and typography foundation"
```

---

## Task 3: Layout Shell & Navbar

**Files:**
- Modify: `frontend/src/components/Layout.jsx`
- Modify: `frontend/src/components/Navbar.jsx`

- [ ] **Step 1: Update Layout.jsx**

Replace the entire contents of `frontend/src/components/Layout.jsx` with:

```jsx
// ============================================
// LAYOUT COMPONENT
// ============================================
// Wraps all pages with Navbar and consistent theme-aware styling.
// ============================================

import Navbar from './Navbar';

const Layout = ({ children }) => {
  return (
    <div
      className="min-h-screen transition-colors duration-200"
      style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
    >
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
};

export default Layout;
```

- [ ] **Step 2: Reskin Navbar.jsx**

This is a large file (740 lines). The reskin replaces visual classes only — all state logic, dropdown behavior, admin functions, and mobile menu logic stay identical.

**What changes in Navbar.jsx:**

Open `frontend/src/components/Navbar.jsx` and make these targeted replacements throughout the file:

1. Add imports at the top (after existing imports):
```jsx
import { useTheme } from '../context/ThemeContext';
```

2. Inside the `Navbar` component, add theme hook after existing destructuring:
```jsx
const { theme, toggleTheme } = useTheme();
```

3. Replace the outer `<nav>` container classes. Find the `<nav` tag and replace its className with:
```jsx
className="glass-nav sticky top-0 z-50"
```

4. Replace the inner container `<div>` classes (the one with `max-w-7xl`) — keep the same structure but update colors:
   - All `bg-gray-800` → remove (handled by glass-nav)
   - All `bg-gray-900` → remove (handled by parent)
   - All `text-gray-100` → `text-[var(--text-primary)]`
   - All `text-gray-300` → `text-[var(--text-secondary)]`
   - All `text-gray-400` → `text-[var(--text-muted)]`
   - All `text-amber-500` → `text-[var(--accent)]`
   - All `hover:text-amber-400` → `hover:text-[var(--accent-hover)]`
   - All `text-white` → `text-[var(--text-primary)]`
   - All `bg-gray-700` (dropdown/mobile backgrounds) → `bg-[var(--bg-secondary)]`
   - All `border-gray-600` → `border-[var(--glass-border)]`
   - All `border-gray-700` → `border-[var(--glass-border)]`
   - All `hover:bg-gray-700` → `hover:bg-[var(--bg-tertiary)]`
   - All `hover:bg-gray-600` → `hover:bg-[var(--bg-tertiary)]`

5. Replace the logo text/image with a text wordmark. Find the logo `<Link>` and replace its content:
```jsx
<Link to="/" className="flex items-center" onClick={closeMobileMenu}>
  <span
    className="text-xl font-bold tracking-tight"
    style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
  >
    BetSmoke
  </span>
</Link>
```

6. Update active nav link styling. Find where active link classes are applied and change `text-amber-500` to `text-[var(--accent)]` and add a bottom indicator:
```jsx
// Active link style:
className="text-[var(--accent)] border-b-2 border-[var(--accent)] pb-1"
// Inactive link style:
className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
```

7. Add theme toggle button. Place it in the right-side controls area, before the user dropdown or login buttons:
```jsx
{/* Theme Toggle */}
<button
  onClick={toggleTheme}
  className="btn-ghost p-2 rounded-lg"
  aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
>
  {theme === 'dark' ? (
    <AppIcon name="sun" size="md" />
  ) : (
    <AppIcon name="moon" size="md" />
  )}
</button>
```

8. Update the admin button styling: replace `bg-amber-600` / `hover:bg-amber-700` with `bg-[var(--accent)]` / `hover:bg-[var(--accent-hover)]`.

9. Update mobile menu panel: replace `bg-gray-800` with glass treatment:
```jsx
className="glass fixed inset-y-0 right-0 w-64 z-50 p-4 overflow-y-auto"
```

10. Also add theme toggle to the mobile menu, at the bottom of the mobile nav links.

**Important:** The AppIcon component must support "sun" and "moon" icon names. Check if those exist; if not, add them using Iconify names `mdi:white-balance-sunny` and `mdi:moon-waning-crescent` (or similar available icons in the existing icon set).

- [ ] **Step 3: Check AppIcon supports sun/moon icons**

Read `frontend/src/components/AppIcon.jsx` and verify it supports "sun" and "moon" names. If it uses a lookup map, add entries. If it passes names directly to Iconify's `<Icon>` component, the names `mdi:weather-sunny` and `mdi:weather-night` should work.

If AppIcon uses a name map, add:
```jsx
'sun': 'mdi:weather-sunny',
'moon': 'mdi:weather-night',
```

- [ ] **Step 4: Verify navbar renders correctly**

Start the dev server, verify:
1. Navbar has glass/frosted background
2. "BetSmoke" appears as Space Grotesk text wordmark
3. Theme toggle button (sun/moon icon) is visible
4. Clicking theme toggle switches between light and dark
5. Nav links show active state with blue accent + bottom indicator
6. Dropdowns and mobile menu work with new colors
7. Scroll the page — navbar sticks to top with glass blur effect

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/Layout.jsx frontend/src/components/Navbar.jsx frontend/src/components/AppIcon.jsx
git commit -m "feat: reskin Layout and Navbar with glass treatment, theme toggle, and updated typography"
```

---

## Task 4: Fixtures List Page

**Files:**
- Modify: `frontend/src/pages/Fixtures.jsx`

- [ ] **Step 1: Reskin Fixtures.jsx**

This is a 2109-line page. Apply theme-aware classes throughout. The same replacement pattern from Navbar applies here. Open the file and make these systematic replacements:

**Color class replacements (apply throughout the entire file):**

| Find | Replace With |
|------|-------------|
| `bg-gray-900` | `bg-[var(--bg-primary)]` |
| `bg-gray-800` | `bg-[var(--bg-secondary)]` |
| `bg-gray-700` | `bg-[var(--bg-tertiary)]` |
| `bg-gray-600` | `bg-[var(--bg-tertiary)]` |
| `text-gray-100` | `text-[var(--text-primary)]` |
| `text-gray-200` | `text-[var(--text-primary)]` |
| `text-gray-300` | `text-[var(--text-secondary)]` |
| `text-gray-400` | `text-[var(--text-muted)]` |
| `text-gray-500` | `text-[var(--text-muted)]` |
| `text-white` | `text-[var(--text-primary)]` |
| `text-amber-500` | `text-[var(--accent)]` |
| `text-amber-400` | `text-[var(--accent-hover)]` |
| `hover:text-amber-400` | `hover:text-[var(--accent-hover)]` |
| `hover:text-amber-300` | `hover:text-[var(--accent-hover)]` |
| `bg-amber-500` | `bg-[var(--accent)]` |
| `bg-amber-600` | `bg-[var(--accent)]` |
| `hover:bg-amber-600` | `hover:bg-[var(--accent-hover)]` |
| `hover:bg-amber-700` | `hover:bg-[var(--accent-hover)]` |
| `hover:bg-gray-700` | `hover:bg-[var(--bg-tertiary)]` |
| `hover:bg-gray-600` | `hover:bg-[var(--bg-tertiary)]` |
| `border-gray-600` | `border-[var(--glass-border)]` |
| `border-gray-700` | `border-[var(--glass-border)]` |
| `focus:ring-amber-500` | `focus:ring-[var(--accent)]` |
| `bg-blue-900/30` | `bg-[var(--accent-muted)]` |
| `text-blue-400` | `text-[var(--accent)]` |
| `text-blue-300` | `text-[var(--accent)]` |
| `bg-green-900/30` | `bg-[var(--success-muted)]` |
| `bg-green-600` | `bg-[var(--success)]` |
| `text-green-400` | `text-[var(--success)]` |
| `text-green-300` | `text-[var(--success)]` |
| `bg-red-900/30` | `bg-[var(--danger-muted)]` |
| `text-red-400` | `text-[var(--danger)]` |
| `text-red-300` | `text-[var(--danger)]` |
| `bg-yellow-900/30` | `bg-[var(--warning-muted)]` |
| `text-yellow-400` | `text-[var(--warning)]` |

**Structural upgrades:**

1. Page title — add `style={{ fontFamily: 'var(--font-display)' }}` to the main page heading.

2. Fixture cards — add `glass` class to each fixture card container. For example, where a fixture card currently has `bg-gray-800 rounded-lg`:
```jsx
className="glass p-4 hover:border-[var(--accent)] transition-colors"
```

3. Date section headers — use display font:
```jsx
style={{ fontFamily: 'var(--font-display)' }}
```

4. League badge pills — use `badge badge-accent` class.

5. LIVE badges — use `badge badge-live` class.

6. FT/AET badges — use `badge badge-finished` class.

7. Search inputs — add `input` class and remove old bg/border/focus classes.

8. Buttons — add appropriate `btn btn-primary`, `btn btn-secondary`, or `btn btn-ghost` classes.

- [ ] **Step 2: Verify Fixtures page**

Check in browser:
1. Page background matches theme
2. Fixture cards have glass effect
3. Date headers use Space Grotesk
4. League badges use accent color
5. LIVE badges pulse green
6. Search input has proper focus ring
7. Toggle to light mode — everything adapts
8. Mobile responsive still works

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/Fixtures.jsx
git commit -m "feat: reskin Fixtures page with glass cards, theme-aware colors, and updated typography"
```

---

## Task 5: FixtureDetail Page

**Files:**
- Modify: `frontend/src/pages/FixtureDetail.jsx`

- [ ] **Step 1: Reskin FixtureDetail.jsx**

This is the largest file (3486 lines). Apply the same color replacement table from Task 4 throughout the entire file. This is a mechanical find-and-replace operation — no structural changes.

**Additional FixtureDetail-specific changes:**

1. Match header section — wrap in `glass` class, use display font for team names.

2. Odds boxes — convert to glass mini-cards:
```jsx
className="glass p-3 text-center"
```
Odds labels: `text-[var(--text-muted)]` uppercase, small.
Odds values: `style={{ fontFamily: 'var(--font-display)' }}`, semibold, `text-[var(--accent)]` for favorite.

3. Accordion/collapsible sections — wrap each section group in `glass`, headers get:
```jsx
className="w-full px-4 py-3 flex items-center justify-between transition-colors hover:bg-[var(--bg-tertiary)]"
style={{ fontFamily: 'var(--font-display)' }}
```

4. Stats tables — apply `table-header` class to `<th>` elements, `table-row-alt` class to `<tr>` elements.

5. Lineup sections — glass container, player names in body font.

6. Events timeline — theme-aware colors for goals (success), cards (warning/danger), substitutions (accent).

7. Weather section — theme-aware background and text.

8. Predictions section (MatchPredictions component is separate — handled in Task 10).

- [ ] **Step 2: Verify FixtureDetail page**

Navigate to a fixture detail page (e.g., `/fixtures/19134913`). Check:
1. Match header is in glass container with team names in Space Grotesk
2. Odds boxes are glass mini-cards with proper accent colors
3. All accordion sections have glass containers
4. Stats tables have proper header styling and alternating rows
5. Events use semantic colors (green goals, yellow/red cards)
6. Both light and dark modes render correctly
7. All existing content and functionality is preserved

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/FixtureDetail.jsx
git commit -m "feat: reskin FixtureDetail page with glass containers, theme-aware odds and stats"
```

---

## Task 6: Auth Pages (Login, Register, ForgotPassword, ResetPassword)

**Files:**
- Modify: `frontend/src/pages/Login.jsx`
- Modify: `frontend/src/pages/Register.jsx`
- Modify: `frontend/src/pages/ForgotPassword.jsx`
- Modify: `frontend/src/pages/ResetPassword.jsx`

- [ ] **Step 1: Reskin Login.jsx**

Apply the color replacement table from Task 4. Additionally:

1. Outer container: replace `bg-gray-700` with `bg-[var(--bg-primary)]`.
2. Form card: replace `bg-gray-800 rounded-lg shadow-md` with `glass`:
```jsx
className="max-w-md w-full glass p-8"
```
3. Page title: add display font:
```jsx
<h1
  className="text-2xl font-bold text-center mb-6"
  style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
>
  Login to BetSmoke
</h1>
```
4. All `<input>` elements: add `input` class, remove old bg/border/focus classes.
5. Submit button: add `btn btn-primary w-full` class, remove old bg classes.
6. Links (Forgot password, Register): use `text-[var(--accent)]` and `hover:text-[var(--accent-hover)]`.
7. Error box: replace `bg-red-900/30 text-red-400` with `bg-[var(--danger-muted)] text-[var(--danger)]`.

- [ ] **Step 2: Reskin Register.jsx**

Same pattern as Login. Additionally:
1. Form card → `glass`.
2. All inputs → `input` class.
3. Select dropdowns → same `input` styling.
4. Submit button → `btn btn-primary`.
5. Security question section → theme-aware colors.

- [ ] **Step 3: Reskin ForgotPassword.jsx**

Same pattern. Glass card, themed inputs, themed buttons.

- [ ] **Step 4: Reskin ResetPassword.jsx**

Same pattern. Glass card, themed inputs, themed buttons. Success state icon uses `text-[var(--success)]`.

- [ ] **Step 5: Verify all auth pages**

Check each page in browser:
1. Centered glass card on theme-aware background
2. Inputs have proper focus rings
3. Buttons use accent color
4. Error messages use danger color
5. Links use accent color
6. Light and dark modes both work

- [ ] **Step 6: Commit**

```bash
git add frontend/src/pages/Login.jsx frontend/src/pages/Register.jsx frontend/src/pages/ForgotPassword.jsx frontend/src/pages/ResetPassword.jsx
git commit -m "feat: reskin auth pages (Login, Register, ForgotPassword, ResetPassword) with glass cards"
```

---

## Task 7: Home Page

**Files:**
- Modify: `frontend/src/pages/Home.jsx`

- [ ] **Step 1: Reskin Home.jsx**

Apply the color replacement table from Task 4 throughout. Additionally:

1. Landing page wrapper: replace `bg-gray-100` with `bg-[var(--bg-primary)]`, replace `text-gray-900` with `text-[var(--text-primary)]`.

2. Hero section: the dark hero box (`bg-gray-800`) becomes a glass container:
```jsx
className="glass py-8 mt-6"
```

3. Feature cards (Fixtures, Teams, Competitions links): convert to glass:
```jsx
className="glass p-5 hover:border-[var(--accent)] transition-all text-center"
```
Remove old `bg-gray-700/50`, `border-gray-600`, `hover:border-amber-500`, `hover:bg-gray-700`.

4. Feature card headings: use display font.

5. Feature card descriptions: use `text-[var(--text-secondary)]`.

6. Icon colors: replace `text-amber-500` with `text-[var(--accent)]`.

7. Authenticated dashboard (if user is logged in): same glass treatment for dashboard cards.

8. LeagueStandings component rendering — the component itself is reskinned in Task 10, so just ensure the wrapper has theme-aware styling.

- [ ] **Step 2: Verify Home page**

Check in browser:
1. Landing page (logged out): glass hero, glass feature cards, accent icons
2. Dashboard (logged in): glass cards, theme-aware content
3. Both light and dark modes work
4. All content and links preserved

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/Home.jsx
git commit -m "feat: reskin Home page with glass hero and feature cards"
```

---

## Task 8: Notes Pages

**Files:**
- Modify: `frontend/src/pages/Notes.jsx`
- Modify: `frontend/src/pages/NoteDetail.jsx`

- [ ] **Step 1: Reskin Notes.jsx**

Apply the color replacement table from Task 4 throughout this 1572-line file. Additionally:

1. Note cards: replace `bg-gray-800` containers with `glass`.
2. Note editor/create modal: glass container for the form.
3. Filter/search bar: inputs use `input` class.
4. Context type filter buttons: use `btn btn-ghost` for inactive, `btn btn-secondary` for active.
5. Drag-and-drop: ensure `@hello-pangea/dnd` drag handles and drop zones still work with glass containers. The DnD library uses inline styles for dragging — glass classes won't interfere.
6. Delete confirmation: use `bg-[var(--danger-muted)]` background with `text-[var(--danger)]`.

- [ ] **Step 2: Reskin NoteDetail.jsx**

Apply color replacements. Note detail card → `glass`. Buttons → `btn` classes. Inputs → `input` class. Link badges → `badge badge-accent`.

- [ ] **Step 3: Verify Notes pages**

Check in browser (must be logged in):
1. Notes list shows glass cards
2. Search and filter work
3. Create/edit note modal has glass background
4. Drag-and-drop still works
5. Delete confirmation shows danger colors
6. Note detail page renders in glass card
7. Both themes work

- [ ] **Step 4: Commit**

```bash
git add frontend/src/pages/Notes.jsx frontend/src/pages/NoteDetail.jsx
git commit -m "feat: reskin Notes and NoteDetail pages with glass cards and theme-aware forms"
```

---

## Task 9: Account Settings & Model Pages

**Files:**
- Modify: `frontend/src/pages/AccountSettings.jsx`
- Modify: `frontend/src/pages/ModelPerformance.jsx`
- Modify: `frontend/src/pages/ModelArchitecture.jsx`

- [ ] **Step 1: Reskin AccountSettings.jsx**

Apply color replacements. Form sections → glass containers. Inputs → `input` class. Buttons → `btn` classes. Section headings → display font. Success/error messages → semantic colors.

- [ ] **Step 2: Reskin ModelPerformance.jsx**

Apply color replacements throughout this 1464-line file. Stats containers → glass. Tables → `table-header` and `table-row-alt` classes. Progress bars → use `var(--accent)` for fills. Section headings → display font.

- [ ] **Step 3: Reskin ModelArchitecture.jsx**

Apply color replacements. Content sections → glass. Code blocks → `bg-[var(--bg-tertiary)]`.

- [ ] **Step 4: Verify all three pages**

Check in browser:
1. Account Settings: glass form sections, proper inputs, both themes
2. Model Performance: glass stat containers, themed tables, both themes
3. Model Architecture: glass content sections, both themes

- [ ] **Step 5: Commit**

```bash
git add frontend/src/pages/AccountSettings.jsx frontend/src/pages/ModelPerformance.jsx frontend/src/pages/ModelArchitecture.jsx
git commit -m "feat: reskin AccountSettings, ModelPerformance, and ModelArchitecture pages"
```

---

## Task 10: Shared Components

**Files:**
- Modify: `frontend/src/components/MatchPredictions.jsx`
- Modify: `frontend/src/components/FloatingNoteWidget.jsx`
- Modify: `frontend/src/components/CupCompetition.jsx`
- Modify: `frontend/src/components/LeagueStandings.jsx`
- Modify: `frontend/src/components/SquadRoster.jsx`
- Modify: `frontend/src/components/AppIcon.jsx`

- [ ] **Step 1: Reskin MatchPredictions.jsx**

Apply color replacements throughout this 692-line component. Prediction containers → glass. Progress bars → `var(--accent)` fill on `var(--bg-tertiary)` track. Score prediction grid → glass mini-cards. Section headers → display font. Home/away color coding: home = `var(--accent)`, away = `var(--text-secondary)`.

- [ ] **Step 2: Reskin FloatingNoteWidget.jsx**

Apply color replacements. Widget container → glass with `position: fixed`. Form inputs → `input` class. Submit button → `btn btn-primary`. Close button → `btn-ghost`.

- [ ] **Step 3: Reskin CupCompetition.jsx**

Apply color replacements. Round containers → glass. Fixture cards within rounds → glass. Match scores → display font.

- [ ] **Step 4: Reskin LeagueStandings.jsx**

Apply color replacements. Table container → glass. Header row → `table-header` class. Data rows → `table-row-alt` class. Team name column → `font-medium text-[var(--text-primary)]`. Position highlighting (top 4, relegation) → use semantic muted colors.

- [ ] **Step 5: Reskin SquadRoster.jsx**

Apply color replacements. Player cards or table → glass containers. Position labels → `badge` classes. Player stats → body font, muted text for labels.

- [ ] **Step 6: Verify AppIcon theme compatibility**

Check that `AppIcon.jsx` uses `currentColor` or inherits color from parent. If it uses hardcoded colors, update them to `currentColor`. This ensures icons adapt to the theme automatically.

- [ ] **Step 7: Verify all shared components**

Navigate to pages that use these components:
1. FixtureDetail → check MatchPredictions renders with new styles
2. FixtureDetail → check FloatingNoteWidget (if logged in)
3. Competitions → check CupCompetition renders correctly
4. Home/TeamDetail → check LeagueStandings table
5. TeamDetail → check SquadRoster
6. Both themes for all components

- [ ] **Step 8: Commit**

```bash
git add frontend/src/components/MatchPredictions.jsx frontend/src/components/FloatingNoteWidget.jsx frontend/src/components/CupCompetition.jsx frontend/src/components/LeagueStandings.jsx frontend/src/components/SquadRoster.jsx frontend/src/components/AppIcon.jsx
git commit -m "feat: reskin all shared components with glass containers and theme-aware styles"
```

---

## Task 11: Remaining Pages

**Files:**
- Modify: `frontend/src/pages/TeamDetail.jsx`
- Modify: `frontend/src/pages/Teams.jsx`
- Modify: `frontend/src/pages/Competitions.jsx`

- [ ] **Step 1: Reskin TeamDetail.jsx**

Apply color replacements throughout this 2156-line file. Team header → glass card with display font for team name. Stats sections → glass containers. Tables (squad, transfers, seasons) → `table-header` and `table-row-alt`. Tabs/navigation → accent color for active, muted for inactive. H2H section → glass cards.

- [ ] **Step 2: Reskin Teams.jsx**

Apply color replacements. Search input → `input` class. Search results → glass cards. Team names → display font.

- [ ] **Step 3: Reskin Competitions.jsx**

Apply color replacements. Competition cards → glass. League logos remain as images. Competition names → display font.

- [ ] **Step 4: Verify remaining pages**

Check in browser:
1. Teams search: glass cards, themed input, both themes
2. TeamDetail: glass sections, themed tables, both themes
3. Competitions: glass competition cards, both themes

- [ ] **Step 5: Commit**

```bash
git add frontend/src/pages/TeamDetail.jsx frontend/src/pages/Teams.jsx frontend/src/pages/Competitions.jsx
git commit -m "feat: reskin TeamDetail, Teams, and Competitions pages"
```

---

## Task 12: Final Polish & Cleanup

**Files:**
- Modify: `frontend/src/components/ProtectedRoute.jsx` (if it has visual elements)
- Review: all modified files for stray hardcoded colors

- [ ] **Step 1: Search for remaining hardcoded Tailwind gray/amber classes**

Run a search across all frontend source files for any remaining hardcoded color classes that should have been replaced:

```bash
cd frontend && grep -rn "bg-gray-\|text-gray-\|text-amber-\|bg-amber-\|border-gray-\|text-white\b" src/ --include="*.jsx" --include="*.js" | grep -v node_modules | grep -v "// "
```

Any hits are classes that were missed during reskin. Update them to use the corresponding CSS custom property from the replacement table in Task 4.

**Exception:** `text-white` inside `btn-primary` or badge components is intentional (white text on colored background). Don't replace those.

- [ ] **Step 2: Check ProtectedRoute.jsx**

Read the file. If it has any visual elements (loading spinner, redirect message), update their colors to theme-aware equivalents.

- [ ] **Step 3: Full visual walkthrough**

Walk through every page in both light and dark modes:
1. Home (logged out) → Home (logged in)
2. Fixtures list → FixtureDetail
3. Teams → TeamDetail
4. Competitions
5. Notes → NoteDetail (logged in)
6. Account Settings (logged in)
7. Model Performance → Model Architecture
8. Login → Register → Forgot Password → Reset Password

For each page verify:
- No hardcoded gray/amber colors visible
- Glass effects render correctly
- Text is readable in both themes
- Focus states use accent color
- All content is preserved
- All interactive elements work

- [ ] **Step 4: Commit any remaining fixes**

```bash
git add -A frontend/src/
git commit -m "chore: final polish — remove stray hardcoded colors and verify full theme coverage"
```
