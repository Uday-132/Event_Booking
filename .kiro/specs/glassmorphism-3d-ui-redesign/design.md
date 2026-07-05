# Design Document — Glassmorphism 3D UI Redesign

## Overview

This design covers the full-site visual overhaul of EventHub, a React 19 / Tailwind CSS v4 ticketing application. The redesign replaces the existing light-pastel color palette with a deep navy/indigo/violet Dark Background and layers a consistent glassmorphism treatment across all six pages (Landing, SignIn, Dashboard, Booking, PaymentDetails, Profile).

Key goals:
- A unified dark canvas so glass elements glow against a dark background.
- A two-tier depth system (foreground vs background Glass Cards) to communicate hierarchy.
- Subtle 3D perspective transforms on Dashboard event cards with hover-flatten behavior.
- Accessibility compliance: WCAG AA text contrast, `prefers-reduced-motion` suppression of all transforms/animations, `focus-visible` rings, and ≥ 44 × 44 px hit targets.
- Zero new dependencies — implemented exclusively in `main.css` and JSX `className` changes.

---

## Architecture

### High-Level Architecture

```
main.css  (single source of CSS truth)
  └── @import "tailwindcss"          (Tailwind v4 base)
  └── @layer base                    (CSS custom properties, body dark bg)
  └── @layer components              (reusable glass classes)
        ├── .glass-card              (base glassmorphism surface)
        ├── .glass-card-shimmer      (refraction shimmer pseudo-element)
        ├── .glass-depth-1           (foreground depth variant)
        ├── .glass-depth-2           (background depth variant)
        └── .card-3d                 (perspective + idle tilt + hover flatten)
  └── @media (prefers-reduced-motion: reduce)
        └── overrides for every selector with animation/transition/transform

React Components (no new files, existing files modified)
  ├── landing.jsx   — Navbar scroll listener, dark orbs, glass nav/footer
  ├── signin.jsx    — Dark bg, glass auth card, dark inputs
  ├── Dashboard.jsx — Glass event cards (.card-3d), dark modals, glass search bar
  ├── Booking.jsx   — Glass seat grid, glass summary sidebar
  ├── PaymentDetails.jsx — Green/yellow tinted glass blocks, glass success state
  └── Profile.jsx   — Glass profile card, glass info panels, glass activity summary

Shared pattern: useReducedMotion hook (inline, no new file)
  └── reads window.matchMedia('(prefers-reduced-motion: reduce)')
  └── conditionally omits .card-3d class from event card wrappers
```

### Component Interaction Diagram

```mermaid
graph TD
    CSS[main.css<br/>.glass-card .glass-depth-1/2<br/>.card-3d .glass-card-shimmer]
    RM[useReducedMotion hook<br/>matchMedia prefers-reduced-motion]

    CSS -->|class applied| LND[landing.jsx<br/>Navbar · Orbs · Hero · Features · Footer]
    CSS -->|class applied| SGN[signin.jsx<br/>Auth container · Inputs · Back button]
    CSS -->|class applied| DSH[Dashboard.jsx<br/>Event cards · Search bar · Admin modals]
    CSS -->|class applied| BKG[Booking.jsx<br/>Seat grid · Summary sidebar]
    CSS -->|class applied| PAY[PaymentDetails.jsx<br/>Success block · Booking summary · Info panel]
    CSS -->|class applied| PRF[Profile.jsx<br/>Profile card · Account info · Activity]

    RM -->|toggles .card-3d| DSH

    DSH -->|scroll event + useState| NAV[Navbar scroll state<br/>scrolled / unscrolled]
    NAV -->|conditional classes| LND
```

### Data Flow: Dark Background + Orbs

Every page root wrapper receives the same three Tailwind utility classes:
`bg-[#0a0f2e]` is replaced by the dark gradient string, plus 3–6 absolutely-positioned orb `<div>` elements. These orbs are purely decorative, carry `aria-hidden="true"`, and their animations are suppressed under `prefers-reduced-motion`.

### Data Flow: Scroll-Aware Navbar (Landing)

```
scroll event (window)
  → scrollY > 0  → setScrolled(true)
  → scrollY === 0 → setScrolled(false)

Navbar className:
  scrolled=false : "bg-white/5 backdrop-blur-md border-white/10"
  scrolled=true  : "bg-black/30 backdrop-blur-xl border-white/20"
```

---

## Components and Interfaces

### 1. CSS Class System (`main.css`)

Four custom classes form the complete visual vocabulary. All other changes are Tailwind utility classes applied directly in JSX.

| Class | Purpose |
|---|---|
| `.glass-card` | Base glassmorphism surface: semi-transparent bg, backdrop-blur, border, box-shadow, shimmer pseudo |
| `.glass-depth-1` | Foreground depth: higher opacity, brighter border, deeper shadow |
| `.glass-depth-2` | Background depth: lower opacity, dimmer border, lighter shadow |
| `.glass-card-shimmer` | Adds the `::before` diagonal refraction gradient overlay |
| `.card-3d` | Idle perspective tilt + hover flatten + hover lift; removed via `useReducedMotion` |

### 2. `useReducedMotion` Hook (inline in Dashboard.jsx)

```jsx
// No new file — defined at top of Dashboard.jsx
const useReducedMotion = () => {
  const [prefersReduced, setPrefersReduced] = React.useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e) => setPrefersReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return prefersReduced;
};
```

Usage in Dashboard event card:
```jsx
const prefersReducedMotion = useReducedMotion();
// ...
<div className={`glass-card glass-depth-1 glass-card-shimmer ${prefersReducedMotion ? '' : 'card-3d'}`}>
```

### 3. Scroll-Aware Navbar (Landing)

```jsx
const [scrolled, setScrolled] = React.useState(false);
React.useEffect(() => {
  const onScroll = () => setScrolled(window.scrollY > 0);
  window.addEventListener('scroll', onScroll, { passive: true });
  return () => window.removeEventListener('scroll', onScroll);
}, []);

const navClasses = scrolled
  ? 'bg-black/30 backdrop-blur-xl border-white/20 shadow-2xl'
  : 'bg-white/5 backdrop-blur-md border-white/10 shadow-lg';
```

### 4. Orb Component Pattern (Inline JSX)

```jsx
{/* 3–6 orbs, aria-hidden, absolute positioning */}
<div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
  <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full blur-3xl
                  bg-gradient-to-br from-violet-600/35 to-indigo-600/35 animate-pulse" />
  <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full blur-3xl
                  bg-gradient-to-br from-blue-700/30 to-purple-700/30 animate-pulse [animation-delay:2s]" />
  <div className="absolute top-1/2 left-1/3 w-72 h-72 rounded-full blur-3xl
                  bg-gradient-to-br from-indigo-500/25 to-violet-500/25 animate-pulse [animation-delay:4s]" />
</div>
```

`animate-pulse` has a 2 s cycle. Additional orbs use Tailwind's arbitrary `[animation-delay:Ns]` syntax for visual variety.

---

## Data Models

No new React state shapes are introduced. Existing state is augmented as follows:

### Landing — Navbar Scroll State

```ts
// Added to existing Landing component state
scrolled: boolean   // false = unscrolled, true = scrollY > 0
```

### Dashboard — Reduced Motion State

```ts
// Read-only derived value (via useReducedMotion hook)
prefersReducedMotion: boolean
```

### CSS Custom Properties (defined in `@layer base`)

```css
:root {
  --dark-bg-from:  #0a0f2e;
  --dark-bg-via:   #1a0a3e;
  --dark-bg-to:    #0d1b4b;

  --glass-bg-depth1:     rgba(255,255,255,0.12);
  --glass-border-depth1: rgba(255,255,255,0.22);
  --glass-shadow-depth1: 0 8px 32px rgba(0,0,0,0.36);

  --glass-bg-depth2:     rgba(255,255,255,0.06);
  --glass-border-depth2: rgba(255,255,255,0.10);
  --glass-shadow-depth2: 0 2px 8px rgba(0,0,0,0.18);
}
```

These variables are consumed only in `main.css`; components use Tailwind utilities or `var()` references inside the custom classes.

---

## CSS Architecture (`main.css`) — Exact Values

Below is the complete low-level specification for every custom block that must exist in `main.css`.

### Full `main.css` Content

```css
@import "tailwindcss";

/* =====================================================
   1. CSS CUSTOM PROPERTIES
   ===================================================== */
@layer base {
  :root {
    --dark-bg-from:  #0a0f2e;
    --dark-bg-via:   #1a0a3e;
    --dark-bg-to:    #0d1b4b;
    --glass-bg-d1:   rgba(255,255,255,0.12);
    --glass-bdr-d1:  rgba(255,255,255,0.22);
    --glass-shd-d1:  0 8px 32px rgba(0,0,0,0.36);
    --glass-bg-d2:   rgba(255,255,255,0.06);
    --glass-bdr-d2:  rgba(255,255,255,0.10);
    --glass-shd-d2:  0 2px 8px rgba(0,0,0,0.18);
  }

  html, body {
    background: linear-gradient(
      135deg,
      var(--dark-bg-from) 0%,
      var(--dark-bg-via)  50%,
      var(--dark-bg-to)  100%
    );
    min-height: 100vh;
    color: rgba(255,255,255,0.9);
  }
}

/* =====================================================
   2. GLASS CARD — BASE
   ===================================================== */
@layer components {
  .glass-card {
    background:         rgba(255,255,255,0.08);
    backdrop-filter:    blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border:             1px solid rgba(255,255,255,0.15);
    box-shadow:
      0 4px 16px rgba(0,0,0,0.25),
      0 1px 0   rgba(255,255,255,0.08) inset;
    border-radius:      1rem;           /* 16px — matches rounded-2xl */
    transition:
      box-shadow 300ms ease,
      border-color 300ms ease,
      transform 300ms ease;
    position: relative;
    overflow: hidden;
  }

  /* Hover lift — only for interactive cards */
  .glass-card:hover {
    box-shadow:
      0 16px 40px rgba(0,0,0,0.40),
      0 1px 0   rgba(255,255,255,0.12) inset;
    border-color: rgba(255,255,255,0.28);
    transform: translateY(-8px);
  }

  /* =====================================================
     3. REFRACTION SHIMMER
     ===================================================== */
  .glass-card-shimmer::before {
    content:    '';
    position:   absolute;
    inset:      0;
    background: linear-gradient(
      135deg,
      rgba(255,255,255,0.14) 0%,
      rgba(255,255,255,0.04) 40%,
      transparent           100%
    );
    pointer-events: none;
    border-radius:  inherit;
    z-index: 0;
  }

  /* Ensure card content sits above shimmer */
  .glass-card-shimmer > * {
    position: relative;
    z-index: 1;
  }

  /* =====================================================
     4. DEPTH LAYER 1 — FOREGROUND
     ===================================================== */
  .glass-depth-1 {
    background:   var(--glass-bg-d1);   /* rgba(255,255,255,0.12) */
    border-color: var(--glass-bdr-d1);  /* rgba(255,255,255,0.22) */
    box-shadow:   var(--glass-shd-d1);  /* 0 8px 32px rgba(0,0,0,0.36) */
  }

  /* =====================================================
     5. DEPTH LAYER 2 — BACKGROUND
     ===================================================== */
  .glass-depth-2 {
    background:   var(--glass-bg-d2);   /* rgba(255,255,255,0.06) */
    border-color: var(--glass-bdr-d2);  /* rgba(255,255,255,0.10) */
    box-shadow:   var(--glass-shd-d2);  /* 0 2px 8px rgba(0,0,0,0.18) */
  }

  .glass-depth-2:hover {
    box-shadow: var(--glass-shd-d1);    /* lift to foreground shadow on hover */
    transition: box-shadow 200ms ease;
  }

  /* =====================================================
     6. 3D PERSPECTIVE CARD
     ===================================================== */
  .card-3d {
    perspective: 1000px;
    transform-style: preserve-3d;
    /* Idle tilt: 1.5° on X, 1° on Y */
    transform: perspective(1000px) rotateX(1.5deg) rotateY(1deg);
    transition: transform 400ms ease-out;
  }

  .card-3d:hover,
  .card-3d:focus-within {
    /* Flatten + lift: 0° tilt, translateY(-4px), scale(1.02) */
    transform: perspective(1000px) rotateX(0deg) rotateY(0deg)
               translateY(-4px) scale(1.02);
  }
}

/* =====================================================
   7. REDUCED MOTION OVERRIDES
   ===================================================== */
@media (prefers-reduced-motion: reduce) {
  /* Remove all CSS animations */
  .animate-pulse,
  .animate-bounce,
  .animate-spin {
    animation: none !important;
  }

  /* Remove all CSS transitions */
  .glass-card,
  .glass-card:hover,
  .glass-depth-2:hover {
    transition: none !important;
  }

  /* Remove all transforms — keep color/shadow feedback */
  .glass-card:hover {
    transform: none !important;
    /* box-shadow and border-color changes are preserved (not overridden) */
  }

  /* Remove 3D card tilt and transition entirely */
  .card-3d,
  .card-3d:hover,
  .card-3d:focus-within {
    perspective:    none !important;
    transform:      none !important;
    transition:     none !important;
    transform-style: flat !important;
  }

  /* Remove general hover transforms */
  *:hover {
    transform: none !important;
  }
}
```

---

## Per-Component Class Change Specifications

### Root Wrapper Pattern (All 6 Pages)

**Remove:** `bg-gradient-to-br from-gray-50 to-gray-100` or `bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50`

**Add:** `bg-gradient-to-br from-[#0a0f2e] via-[#1a0a3e] to-[#0d1b4b]` plus the orb block (see Components section above).

---

### `landing.jsx`

#### Navbar

| Element | Remove | Add |
|---|---|---|
| `<nav>` | `bg-white/70 backdrop-blur-lg border-white/30 shadow-xl` | `border-b transition-all duration-300` + conditional scroll classes (see below) |
| Nav link default | `text-gray-900`, `text-gray-600` | `text-white/90` |
| Nav link hover | `hover:text-blue-600 hover:bg-blue-50/...` | `hover:text-white hover:bg-white/10` |
| Brand text gradient | `from-blue-600 via-purple-600 to-pink-600` | `from-blue-300 via-purple-300 to-pink-300` |
| "Welcome back" text | `text-gray-600`, `text-gray-900` | `text-white/80`, `text-white` |

Scroll-state classes (applied to `<nav>` via `scrolled` boolean):
```
scrolled=false: "bg-white/5 backdrop-blur-md border-white/10 shadow-lg"
scrolled=true:  "bg-black/30 backdrop-blur-xl border-white/20 shadow-2xl"
```

#### Hero Section

| Element | Remove | Add |
|---|---|---|
| `<h1>` | `text-gray-900` | `text-white` |
| `<p>` body | `text-gray-600` | `text-white/70` |
| "Learn More" / "View All" secondary CTA inner span | `bg-white/80 ... text-gray-700 hover:text-gray-900` | `bg-white/10 ... text-white/80 hover:text-white` |

#### Stats Cards (3 cards)

| Remove | Add |
|---|---|
| `bg-white/80 backdrop-blur-lg border-white/30` | `glass-card glass-depth-1 glass-card-shimmer` |
| `text-gray-600` (label) | `text-white/70` |
| gradient text on numbers — keep as-is | — |

#### Features Section

| Element | Remove | Add |
|---|---|---|
| Section `<h2>` | `text-gray-900` | `text-white` |
| Section `<p>` | `text-gray-600` | `text-white/70` |
| Feature cards | `bg-white/80 backdrop-blur-lg border-white/30` | `glass-card glass-depth-1 glass-card-shimmer` |
| Card `<h3>` | `text-gray-900` | `text-white` |
| Card `<p>` | `text-gray-600` | `text-white/70` |

#### Featured Events Section

| Element | Remove | Add |
|---|---|---|
| Section wrapper | `bg-white/50 backdrop-blur-sm` | `bg-white/5 backdrop-blur-sm` |
| Section `<h2>`, `<p>` | `text-gray-900`, `text-gray-600` | `text-white`, `text-white/70` |
| Event cards | `bg-white rounded-3xl border-gray-100` | `glass-card glass-depth-1 overflow-hidden rounded-3xl` |
| Card `<h3>` | `text-gray-900` | `text-white` |
| Card meta (`Clock`, `MapPin`) | `text-gray-600` | `text-white/70` |
| Category chip | `bg-white/90 text-blue-600` / etc. | `bg-blue-500/30 text-blue-200 border border-blue-400/40` |

#### Footer

| Remove | Add |
|---|---|
| `bg-white/80 backdrop-blur-lg border-white/30` | `bg-white/5 backdrop-blur-lg border-white/10` |
| `text-gray-600` | `text-white/70` |
| `text-gray-500` (links, copyright) | `text-white/50 hover:text-white/80` |
| Brand gradient | `from-blue-600 via-purple-600 to-pink-600` → `from-blue-300 via-purple-300 to-pink-300` |

---

### `signin.jsx`

#### Root Wrapper
Remove `bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50`; add `bg-gradient-to-br from-[#0a0f2e] via-[#1a0a3e] to-[#0d1b4b]`.

Update orbs: change `from-blue-400/30 to-purple-400/30` → `from-violet-600/35 to-indigo-600/35`; `from-pink-400/30 to-orange-400/30` → `from-blue-700/30 to-purple-700/30`.

#### Back Button

| Remove | Add |
|---|---|
| `bg-white/80 hover:bg-white/90 text-gray-700 border-white/30` | `bg-white/10 hover:bg-white/20 text-white/90 border-white/20 backdrop-blur-md` |

#### Auth Form Container

| Remove | Add |
|---|---|
| `bg-white/80 backdrop-blur-lg border-white/30` | `glass-card glass-depth-1 glass-card-shimmer` |

Header gradient stays: `from-blue-500 via-purple-500 to-pink-500` — no change.

#### Form Inputs (all `<input>` and `<select>`)

| Remove | Add |
|---|---|
| `border-gray-200 bg-white/50 backdrop-blur-sm` focus `ring-purple-500` | `bg-white/10 border-white/20 text-white placeholder-white/40 backdrop-blur-sm focus:ring-purple-400 focus:border-purple-400` |

#### Labels

| Remove | Add |
|---|---|
| `text-gray-700` | `text-white/80` |

#### Divider + "or" text

| Remove | Add |
|---|---|
| `border-gray-200`, `text-gray-500` | `border-white/20`, `text-white/40` |

#### Social Login Buttons

| Button | Remove | Add |
|---|---|---|
| Google | `bg-white hover:bg-gray-50 border-gray-200 text-gray-700` | `bg-white/10 hover:bg-white/20 border-white/20 text-white/90` |
| Facebook | `bg-blue-600 hover:bg-blue-700 text-white` — keep gradient structure | `bg-blue-600/70 hover:bg-blue-600 border border-blue-400/30 text-white` |

#### Toggle Mode Text

| Remove | Add |
|---|---|
| `text-gray-600` | `text-white/70` |
| `text-purple-600 hover:text-purple-700` | `text-purple-300 hover:text-purple-200` |

#### Forgot Password link

| Remove | Add |
|---|---|
| `text-gray-600 hover:text-gray-800` | `text-white/50 hover:text-white/80` |

---

### `Dashboard.jsx`

#### Root Wrapper

Remove `bg-gradient-to-br from-gray-50 to-gray-100`; add `bg-gradient-to-br from-[#0a0f2e] via-[#1a0a3e] to-[#0d1b4b]`. Add orb block.

#### Header Text

| Remove | Add |
|---|---|
| `text-gray-800` (h1) | `text-white` |
| `text-gray-600` (subtitle p) | `text-white/70` |

#### User Info Bar

| Remove | Add |
|---|---|
| `bg-white rounded-xl shadow-lg` | `glass-card glass-depth-2` |
| `text-gray-600 text-gray-800` | `text-white/70 text-white` |
| Admin badge `bg-purple-100 text-purple-800` | `bg-purple-500/30 text-purple-200 border border-purple-400/40` |

#### Search / Filter Bar

| Remove | Add |
|---|---|
| `bg-white rounded-2xl shadow-lg` (outer) | `glass-card glass-depth-2` |
| Search input `border-gray-300 bg-gray-50 ...` | `bg-white/10 border-white/20 text-white placeholder-white/40 focus:ring-purple-400 focus:border-purple-400` |
| Search icon svg `text-gray-400` | `text-white/40` |
| Category select `border-gray-300 bg-gray-50` | `bg-white/10 border-white/20 text-white focus:ring-purple-400 focus:border-purple-400` |
| Refresh button `bg-gray-100 text-gray-700 hover:bg-gray-200` | `bg-white/10 border border-white/20 text-white/80 hover:bg-white/20` |
| Results count text `text-gray-600` | `text-white/60` |
| Clear Filters link `text-blue-600 hover:text-blue-800` | `text-blue-300 hover:text-white` |

#### Event Cards

| Remove | Add |
|---|---|
| `bg-white rounded-2xl shadow-lg hover:shadow-xl` | `glass-card glass-depth-1 glass-card-shimmer` + conditional `card-3d` |
| `text-gray-900` (title h3) | `text-white` |
| `text-gray-600` (meta) | `text-white/70` |
| `text-blue-600` (category) | `text-blue-300` |
| `text-gray-500` (description) | `text-white/50` |
| Price badge `bg-white bg-opacity-90 backdrop-blur-sm text-gray-800` | `bg-black/40 backdrop-blur-sm text-white border border-white/20` |
| Admin ID badge `bg-blue-500` — keep color, no change | — |
| `hover:scale-105` on card wrapper | removed (handled by `.glass-card:hover` and `.card-3d:hover`) |

#### Loading / Empty States

| Remove | Add |
|---|---|
| Outer div `text-center py-12` (no background) | wrap with `glass-card glass-depth-1 p-12 text-center` |
| Spinner `text-gray-400` | `text-white/40` (icon) |
| Spinner `border-b-2 border-blue-500` | `border-b-2 border-blue-300` |
| `text-gray-900` (heading) | `text-white` |
| `text-gray-500` (description) | `text-white/60` |

#### Admin Modals (Create + Update Event)

| Element | Remove | Add |
|---|---|---|
| Overlay | `bg-black bg-opacity-50` | `bg-black/70 backdrop-blur-sm` |
| Modal dialog | `bg-white rounded-2xl shadow-2xl` | `glass-card glass-depth-1 glass-card-shimmer bg-indigo-950/90` |
| Modal `<h2>` | `text-gray-800` | `text-white` |
| Close `<button>` icon | `text-gray-500 hover:text-gray-700` | `text-white/50 hover:text-white transition-colors duration-150` |
| Form labels | `text-sm font-medium text-gray-700` | `text-sm font-medium text-white/80` |
| Form inputs | `border-gray-300 focus:ring-blue-500` | `bg-white/10 border-white/20 text-white placeholder-white/40 focus:ring-purple-400 focus:border-purple-400` |
| Cancel button | `border border-gray-300 text-gray-700 hover:bg-gray-50` | `bg-white/10 border border-white/20 text-white hover:bg-white/20` |
| Submit button | existing gradient (keep) | add `shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)]` |

---

### `Booking.jsx`

#### Root Wrapper

Remove `bg-gradient-to-br from-gray-50 to-gray-100`; add `bg-gradient-to-br from-[#0a0f2e] via-[#1a0a3e] to-[#0d1b4b]`. Add orb block.

#### Header

| Remove | Add |
|---|---|
| Back button `text-gray-600 hover:text-gray-800` | `text-white/70 hover:text-white` |
| `<h1>` `text-gray-800` | `text-white` |
| `<p>` `text-gray-600` | `text-white/70` |

#### Event Details Panel (left / main column)

| Remove | Add |
|---|---|
| `bg-white rounded-2xl shadow-lg` | `glass-card glass-depth-2` |
| `<h2>` `text-gray-900` | `text-white` |
| Meta icons `text-gray-600` | `text-white/70` |
| `text-gray-500` (sub-labels) | `text-white/50` |
| Section heading `text-gray-900` | `text-white` |
| Description `text-gray-600` | `text-white/70` |
| "Select Your Seats" heading `text-gray-900` | `text-white` |
| Seat legend `<span>` text | `text-white/70` |
| Seat legend color swatches — update to match new seat styles (see below) | — |

#### Seat Grid Container

| Remove | Add |
|---|---|
| `bg-gray-50 p-6 rounded-xl` (seat grid wrapper) | `glass-card glass-depth-2 p-6 rounded-xl` |
| `text-gray-600` (count info) | `text-white/60` |

#### Seat Button Styles (in `getSeatStyling`)

| State | Remove | Add |
|---|---|---|
| available | `bg-gray-200 text-gray-700 hover:bg-gray-300 hover:scale-105` | `bg-white/15 text-white/80 border border-white/20 hover:bg-white/30 hover:border-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400` |
| selected  | `bg-blue-500 text-white hover:bg-blue-600 scale-110 shadow-lg` | `bg-blue-500/70 text-white border border-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.5)] scale-110` |
| booked    | `bg-red-200 text-red-800 cursor-not-allowed opacity-50` | `bg-red-500/20 text-red-300/60 border border-red-500/30 cursor-not-allowed opacity-50 pointer-events-none` |

#### STAGE Indicator

| Remove | Add |
|---|---|
| `bg-gray-800 text-white px-8 py-2 rounded-lg` | `bg-white/10 backdrop-blur-sm text-white/90 border border-white/20 px-8 py-2 rounded-lg` |

#### Booking Summary Sidebar

| Remove | Add |
|---|---|
| `bg-white rounded-2xl shadow-lg` | `glass-card glass-depth-1 glass-card-shimmer` |
| `<h3>` `text-gray-900` | `text-white` |
| Summary row labels `text-gray-600` | `text-white/70` |
| Summary row values `font-medium` | `text-white` |
| Border dividers `border-b` | `border-white/10` |
| Total label/value `font-bold` | `text-white` |
| Total value `text-blue-600` | `text-blue-300` |
| Confirmed booking status block `bg-green-50 border-green-200` | `bg-green-500/15 border border-green-400/30` |
| Confirmed booking text `text-green-800`, `text-green-700` | `text-green-300`, `text-green-200` |
| Confirm button — keep gradient, add glow | `shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)]` |
| Cancel Booking button — keep red gradient | keep |
| "Please select" helper text `text-gray-500` | `text-white/50` |
| Bullet info text `text-gray-500` | `text-white/50` |

#### Cancel Modal

| Remove | Add |
|---|---|
| `bg-white rounded-2xl shadow-2xl` | `glass-card glass-depth-1 glass-card-shimmer bg-indigo-950/90` |
| `text-gray-800` (h3) | `text-white` |
| Close button `text-gray-500 hover:text-gray-700` | `text-white/50 hover:text-white` |
| `text-gray-600` body text | `text-white/70` |
| `bg-gray-50 p-4 rounded-lg` booking info block | `bg-white/10 rounded-lg p-4` |
| `text-gray-700` inside info block | `text-white/80` |
| Warning `text-red-600` | `text-red-300` |
| "Keep Booking" button `border-gray-300 text-gray-700 hover:bg-gray-50` | `bg-white/10 border-white/20 text-white hover:bg-white/20` |
| "Yes, Cancel" button `bg-red-500` | keep, add `border border-red-400/30` |

---

### `PaymentDetails.jsx`

#### Root Wrapper

Remove `bg-gradient-to-br from-gray-50 to-gray-100`; add `bg-gradient-to-br from-[#0a0f2e] via-[#1a0a3e] to-[#0d1b4b]`. Add orb block.

#### Loading / Error States

| Remove | Add |
|---|---|
| `bg-gradient-to-br from-gray-50 to-gray-100` | dark bg gradient |
| Spinner `border-blue-500` | `border-blue-300` |
| `text-gray-600` | `text-white/70` |
| "No booking data" text `text-gray-600` | `text-white/70` |
| Wrap text in `glass-card glass-depth-1 p-8 text-center` | — |

#### Header

| Remove | Add |
|---|---|
| Back button `text-gray-600 hover:text-gray-800` | `text-white/70 hover:text-white` |
| `<h1>` `text-gray-800` | `text-white` |
| `<p>` `text-gray-600` | `text-white/70` |

#### Success Status Block

| Remove | Add |
|---|---|
| `bg-white rounded-2xl shadow-lg` | `glass-card glass-depth-1 glass-card-shimmer bg-green-500/10 border-green-400/30` |
| `<h2>` `text-gray-900` | `text-white` |
| Booking ID `text-blue-600` | `text-blue-300` |
| `<p>` `text-gray-600` | `text-white/70` |
| `bg-green-50 border-green-200` inner badge | `bg-green-500/20 border border-green-400/40` |
| Inner badge `text-green-800` | `text-green-200` |
| CheckCircle icon `text-green-500` | `text-green-400` + `filter drop-shadow(0 0 8px rgba(74,222,128,0.6))` |

#### Event Details Card

| Remove | Add |
|---|---|
| `bg-white rounded-2xl shadow-lg` | `glass-card glass-depth-2` |
| `<h3>` `text-gray-900` | `text-white` |
| Meta `text-gray-600` | `text-white/70` |
| Sub-labels `text-gray-500` | `text-white/50` |
| `<h4>` `text-gray-900` | `text-white` |
| Description `text-gray-600` | `text-white/70` |

#### Booking Summary Card

| Remove | Add |
|---|---|
| `bg-white rounded-2xl shadow-lg` | `glass-card glass-depth-1 glass-card-shimmer` |
| `<h3>` `text-gray-900` | `text-white` |
| Row labels `text-gray-600` | `text-white/70` |
| Row values | `text-white` |
| Divider `border-b` | `border-white/10` |
| Total label `font-bold` | `text-white` |
| Total value `text-green-600` | `text-green-300` |

#### Important Information Panel

| Remove | Add |
|---|---|
| `bg-yellow-50 border-yellow-200` | `bg-yellow-500/10 border border-yellow-400/30` |
| `<h4>` `text-yellow-800` | `text-yellow-200` |
| `<p>` `text-yellow-700` | `text-yellow-300/90` |

---

### `Profile.jsx`

#### Root Wrapper

Remove `bg-gradient-to-br from-gray-50 to-gray-100`; add `bg-gradient-to-br from-[#0a0f2e] via-[#1a0a3e] to-[#0d1b4b]`. Add orb block.

#### Loading State

| Remove | Add |
|---|---|
| `bg-gradient-to-br from-gray-50 to-gray-100` | dark bg gradient |
| Spinner `border-blue-500` | `border-blue-300` |
| `text-gray-600` | `text-white/70` |
| Wrap in `glass-card glass-depth-1 p-8` | — |

#### Header

| Remove | Add |
|---|---|
| Back button `text-gray-600 hover:text-gray-800` | `text-white/70 hover:text-white` |
| `<h1>` `text-gray-800` | `text-white` |
| `<p>` `text-gray-600` | `text-white/70` |

#### Profile Card (left column)

| Remove | Add |
|---|---|
| `bg-white rounded-2xl shadow-lg` | `glass-card glass-depth-1 glass-card-shimmer` |
| Camera button `bg-white hover:shadow-xl` | `bg-white/20 hover:bg-white/30 border border-white/20` |
| `<h2>` `text-gray-900` | `text-white` |
| `<p>` email `text-gray-600` | `text-white/70` |
| Role badge admin `bg-purple-100 text-purple-800` | `bg-purple-500/30 text-purple-200 border border-purple-400/40` |
| Role badge member `bg-blue-100 text-blue-800` | `bg-blue-500/30 text-blue-200 border border-blue-400/40` |
| Logout button `bg-red-500 hover:bg-red-600` | `bg-red-500/40 border border-red-400/40 text-white hover:bg-red-500/70 hover:shadow-[0_0_16px_rgba(239,68,68,0.4)]` |

#### Account Information Panel

| Remove | Add |
|---|---|
| `bg-white rounded-2xl shadow-lg` | `glass-card glass-depth-2` |
| `<h3>` `text-gray-900` | `text-white` |
| Field labels `text-gray-500` (read mode) | `text-white/60` |
| Field labels `text-gray-700` (edit form) | `text-white/80` |
| Value display `bg-gray-50 rounded-lg` | `bg-white/10 rounded-lg` |
| Value text `text-gray-900` | `text-white/90` |
| Icon `text-gray-400` | `text-white/40` |
| Edit inputs `border-gray-300 focus:ring-blue-500` | `bg-white/10 border-white/20 text-white placeholder-white/40 focus:ring-purple-400` |
| Cancel button `border-gray-300 text-gray-700 hover:bg-gray-50` | `bg-white/10 border-white/20 text-white hover:bg-white/20` |

#### Activity Summary Panel

| Remove | Add |
|---|---|
| `bg-white rounded-2xl shadow-lg` | `glass-card glass-depth-2` |
| `<h3>` `text-gray-900` | `text-white` |
| Activity stat cards `bg-blue-50` / `bg-green-50` / `bg-purple-50` | `bg-blue-500/15 border border-blue-400/20` / `bg-green-500/15 border border-green-400/20` / `bg-purple-500/15 border border-purple-400/20` |
| Stat values `text-blue-600` / `text-green-600` / `text-purple-600` | `text-blue-300` / `text-green-300` / `text-purple-300` |
| Labels `text-gray-600` | `text-white/60` |

#### Message Display (success/error banners across all pages)

| Remove | Add |
|---|---|
| `bg-green-100 text-green-700 border-green-200` | `bg-green-500/20 text-green-200 border border-green-400/30` |
| `bg-red-100 text-red-700 border-red-200` | `bg-red-500/20 text-red-200 border border-red-400/30` |

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The properties below are derived from the acceptance criteria that are amenable to property-based testing. Purely visual/structural criteria (exact CSS values, specific element class names) are covered by the example-based and smoke tests in the Testing Strategy section.

**Property Reflection:** After analysis, the following properties from the prework were consolidated:
- 4.5 ("no card-3d when reduced-motion") and 4.6 ("class is togglable") are the same invariant — combined into Property 3.
- 1.2 ("orb count 3–6") and 1.4 ("orbs static under reduced-motion") are independent and both kept.
- 12.2 and 12.3 (CSS reduced-motion and focus-visible constraints) are kept as separate structural properties.
- 12.4 and 12.5 (aria/accessibility properties on generated content) are kept — they hold across all input values.
- 5.7 (badge class constraint) is kept as a property over all badge elements.
- 6.2 (scroll navbar) is kept as a small but meaningful state-machine property.

---

### Property 1: Orb Count Invariant

*For any* page component that renders the Dark_Background, the number of decorative orb elements rendered (identified by `aria-hidden="true"` blurred radial gradient divs) must be at least 3 and at most 6.

**Validates: Requirements 1.2**

---

### Property 2: Orbs Are Static Under Reduced Motion

*For any* page component rendered with `prefers-reduced-motion: reduce` active (simulated by stubbing `window.matchMedia` to return `matches: true`), every orb element's `className` string must not contain any animation class token (`animate-pulse`, `animate-bounce`, `animate-spin`, or any `animation-` arbitrary value class).

**Validates: Requirements 1.4, 12.1**

---

### Property 3: `card-3d` Class Is Absent When Reduced Motion Is Preferred

*For any* Dashboard event card element, when `useReducedMotion()` returns `true` (reduced-motion preferred), the rendered card element's `className` must not contain the token `"card-3d"`; when `useReducedMotion()` returns `false`, the rendered card element's `className` must contain `"card-3d"`. The presence of the class is exclusively determined by the reduced-motion preference.

**Validates: Requirements 4.5, 4.6**

---

### Property 4: Reduced-Motion Block Preserves Non-Motion Feedback

*For any* CSS rule selector declared inside the `@media (prefers-reduced-motion: reduce)` block in `main.css`, none of the following properties may be set to `none` or `unset`: `background-color`, `border-color`, `box-shadow`. Only `animation`, `transition`, and `transform` may be set to `none` in that block.

**Validates: Requirements 12.2**

---

### Property 5: Focus Rings Use `focus-visible`, Not Bare `focus`

*For any* CSS rule in `main.css` that declares `outline` or `outline-width` or `ring` (via Tailwind's generated ring utilities in the output), the selector must contain `:focus-visible` and must not use a bare `:focus` pseudo-class without the `-visible` qualifier.

**Validates: Requirements 12.3**

---

### Property 6: Event Card Image Placeholder Has Identifying `aria-label`

*For any* event object where the `image` property is `null`, `undefined`, or an empty string, the rendered placeholder element (the gradient `<div>` shown in place of an `<img>`) must have an `aria-label` attribute whose value contains the string `"placeholder"` and the event's `title` string.

**Validates: Requirements 12.4**

---

### Property 7: Seat Button `title` Encodes Number and Status

*For any* seat number `N` (positive integer ≤ `totalSeats`) and status value in `{"available", "selected", "booked"}`, the rendered seat `<button>` element must have a `title` attribute that contains both `N` as a substring and the status word as a substring.

**Validates: Requirements 12.5, 7.5**

---

### Property 8: Badge Elements Do Not Use Light Background Classes

*For any* badge, chip, or status label element rendered across all six pages (role badges, category chips, admin badges, booking-confirmed chip), the element's `className` must not contain any class matching the pattern `bg-*-50`, `bg-*-100`, or `bg-*-200` (Tailwind's lightest tint scale), since these would be invisible against the dark background.

**Validates: Requirements 5.7**

---

### Property 9: Scroll State Machine Produces Correct Navbar Classes

*For any* boolean value of `scrolled` (the landing navbar scroll state), the Landing navbar element's `className` must contain:
- When `scrolled = false`: `backdrop-blur-md` and a low-opacity background class (containing `/5` or `/10` opacity suffix)
- When `scrolled = true`: `backdrop-blur-xl` and a higher-opacity background class (containing `/30` opacity suffix or greater)

The two states must produce visually distinct class sets (at minimum, the backdrop-blur level and background opacity must differ).

**Validates: Requirements 6.2**

---

## Error Handling

### CSS Fallbacks

- `backdrop-filter: blur()` is not supported in all browsers. The `glass-card` rule should include a non-`backdrop-filter` fallback background (slightly higher opacity, e.g., `rgba(255,255,255,0.18)`) so content remains legible if blur is unavailable.
- The `-webkit-backdrop-filter` vendor prefix must accompany every `backdrop-filter` declaration for Safari compatibility.
- If Tailwind's `backdrop-blur-*` utilities do not generate `-webkit-backdrop-filter`, the raw CSS in `.glass-card` handles this directly.

### Reduced Motion Edge Cases

- `useReducedMotion` reads `window.matchMedia` synchronously during initialisation (via `useState` lazy initialiser). If `window` is unavailable (SSR context), the hook should default to `false` (motions enabled) to avoid crashing.
- The media query `change` listener must be cleaned up in the `useEffect` return to prevent memory leaks on component unmount.

### Missing Event Image

- When `event.image` is falsy, the placeholder gradient `<div>` renders in place of `<img>`. The `<div>` must carry `aria-label` (see Property 6) and `role="img"` so screen readers announce it correctly.
- The existing `alt` text on `<img>` tags must be preserved unchanged.

### Booking / PaymentDetails Navigation

- `PaymentDetails` redirects to `/dashboard` if `location.state?.booking` or `location.state?.event` is absent. This guard is already in place and must not be removed during the redesign.

### Admin Modal Z-Index

- The modal overlay uses `z-50` (Tailwind). The orb decorations on the page background use `z-0` (default). The relative stacking must be preserved: `orbs (z-0) < page content (z-10) < modals (z-50)`.

---

## Testing Strategy

### Dual Testing Approach

This feature is primarily a CSS + JSX className transformation. The dominant test types are:

1. **Smoke tests** — verify CSS structural rules exist in `main.css` (class names, property values, reduced-motion block).
2. **Example-based unit tests** — verify that named elements in rendered components have the expected Tailwind/custom class names.
3. **Property-based tests** — verify invariants that hold across generated inputs (orb counts, seat button attributes, badge classes, scroll state, aria attributes, reduced-motion class toggling).

Property-based tests use **fast-check** (the standard PBT library for JavaScript/TypeScript projects), configured with a minimum of 100 runs per property. Render tests use `@testing-library/react`.

### Smoke Tests (`main.css` Structure)

| Test | What to Assert |
|---|---|
| `.glass-card` rule exists | `backdrop-filter: blur(20px)` and `border-radius: 1rem` present |
| `.glass-card:hover` rule | `transform: translateY(-8px)` and `transition: ... 300ms ease` |
| `.glass-card-shimmer::before` | `content: ''`, `linear-gradient(135deg, ...)`, `position: absolute` |
| `.glass-depth-1` rule | `background: rgba(255,255,255,0.12)`, `border-color: rgba(255,255,255,0.22)`, `box-shadow: 0 8px 32px` |
| `.glass-depth-2` rule | `background: rgba(255,255,255,0.06)`, `border-color: rgba(255,255,255,0.10)`, `box-shadow: 0 2px 8px` |
| `.glass-depth-2:hover` | `box-shadow` matches depth-1 value, `transition: ... 200ms ease` |
| `.card-3d` rule | `perspective(1000px)`, `rotateX(1.5deg)`, `rotateY(1deg)`, `transition: 400ms ease-out` |
| `.card-3d:hover` | `rotateX(0deg) rotateY(0deg) translateY(-4px) scale(1.02)` |
| `.card-3d:focus-within` | same as `:hover` transform |
| `@media (prefers-reduced-motion: reduce)` block | exists, overrides `animation`, `transition`, `transform` |
| No bare `:focus` outline rules | no `outline` on `:focus` without `:focus-visible` |

### Example-Based Unit Tests (per component)

Each component gets a `describe` block. Key assertions:

- **Landing**: Navbar has `backdrop-blur` class; brand text gradient uses `blue-300/purple-300/pink-300`; footer has `bg-white/5` and `border-white/10`; stats/feature/event cards have `glass-card`.
- **SignIn**: Root wrapper has dark gradient; auth container has `glass-card glass-depth-1`; inputs have `bg-white/10 border-white/20`; back button has `bg-white/10`.
- **Dashboard**: Event cards have `glass-card glass-depth-1 glass-card-shimmer`; search bar wrapper has `glass-card glass-depth-2`; create/update modal dialog has `glass-card`; form inputs have `bg-white/10`.
- **Booking**: Summary sidebar has `glass-card glass-depth-1`; event details panel has `glass-card glass-depth-2`; seat grid container has `glass-card glass-depth-2`; STAGE indicator has `bg-white/10 border-white/20`.
- **PaymentDetails**: Success block has `bg-green-500/10 border-green-400/30`; important info panel has `bg-yellow-500/10 border-yellow-400/30`; booking summary has `glass-card glass-depth-1`.
- **Profile**: Profile card has `glass-card glass-depth-1`; account info panel has `glass-card glass-depth-2`; activity stats have no `bg-*-50/100/200` classes; logout button has `bg-red-500/40`.

### Property-Based Tests

```js
// Property 1 — Orb count invariant
// fast-check: fc.integer({ min: 0, max: 5 }) for page index
// Render each page, count aria-hidden blur divs, assert 3 ≤ count ≤ 6

// Property 2 — No animation classes under reduced motion
// fc.boolean() for each orb slot irrelevant — stub matchMedia, render all pages,
// check no className contains animation tokens

// Property 3 — card-3d toggle by prefersReducedMotion
// fc.boolean() → prefersReducedMotion
// Render Dashboard event card with that value
// Assert: className.includes('card-3d') === !prefersReducedMotion

// Property 4 — Reduced-motion block does not clobber non-motion feedback
// Parse main.css reduced-motion block (static — run once)
// For each selector rule, assert no background-color/border-color/box-shadow: none

// Property 5 — focus-visible selector requirement
// Parse main.css (static — run once)
// For each outline-setting rule, assert selector includes :focus-visible

// Property 6 — Event placeholder aria-label
// fc.record({ title: fc.string({ minLength: 1 }), image: fc.constant(null) })
// Render Dashboard event card with event.image = null
// Assert placeholder div.aria-label includes event.title

// Property 7 — Seat button title encodes N and status
// fc.integer({ min: 1, max: 200 }) × fc.constantFrom('available','selected','booked')
// Render seat button with those inputs
// Assert button.title.includes(String(N)) && button.title.includes(status)

// Property 8 — No light-bg classes on badges
// fc.constantFrom('admin', 'user') for role
// fc.string() for category
// Render Profile + Dashboard with those inputs
// Assert no badge element className matches /bg-\w+-[125]00/

// Property 9 — Scroll state produces distinct class sets
// fc.boolean() → scrolled
// Render Landing with scrolled state
// Assert navbar className satisfies the correct blur/opacity tier
```

Each property test is tagged with:
`// Feature: glassmorphism-3d-ui-redesign, Property N: <property text>`

**Minimum iterations**: 100 per property (fast-check default, keep `numRuns: 100` in config).

### Accessibility Verification

The following cannot be automated as generative property tests and require manual or tool-assisted verification:

- WCAG AA contrast ratios (4.5:1 body, 3:1 large text) against composited dark background + glass overlay.
- Hit-target sizes ≥ 44 × 44 px after layout.
- Screen reader announcement of orb `aria-hidden` elements (should be silenced).
- Visual regression: `backdrop-filter: blur` rendering in Safari/Firefox.

Recommended: run `axe-core` accessibility checks as a post-render scan in the test suite, and conduct a one-time manual review with a contrast analyser tool (e.g., the browser DevTools accessibility panel) against the rendered dark background.
