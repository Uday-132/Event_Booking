# Implementation Plan: Glassmorphism 3D UI Redesign

## Overview

Apply a unified glassmorphism + 3D visual overhaul to all six EventHub pages (Landing, SignIn,
Dashboard, Booking, PaymentDetails, Profile) using only `main.css` custom classes and JSX
`className` changes. No new files or dependencies are introduced.

Implementation order: CSS foundation first (everything depends on it), then each page in order
of routing complexity, finishing with tests and accessibility audit.

## Tasks

- [x] 1. Write `main.css` CSS foundation — glass classes, 3D card, reduced-motion overrides
  - [x] 1.1 Add CSS custom properties and dark body background in `@layer base`
    - Declare `--dark-bg-from`, `--dark-bg-via`, `--dark-bg-to` and the six glass variable pairs
    - Set `html, body` to the 135° dark gradient and `min-height: 100vh; color: rgba(255,255,255,0.9)`
    - File: `src/main.css`
    - _Requirements: 1.1, 1.5_

  - [x] 1.2 Add `.glass-card` base class and `.glass-card-shimmer` pseudo-element in `@layer components`
    - Implement `backdrop-filter: blur(20px)`, `-webkit-backdrop-filter`, semi-transparent bg/border,
      layered box-shadow, `border-radius: 1rem`, hover lift (`translateY(-8px)` 300 ms ease),
      `position: relative; overflow: hidden`
    - Implement `::before` refraction shimmer: `linear-gradient(135deg, rgba(255,255,255,0.14) → transparent)`,
      `position: absolute; inset: 0; pointer-events: none; z-index: 0`
    - Add `> *` rule to place card content at `z-index: 1` above shimmer
    - File: `src/main.css`
    - _Requirements: 2.1, 2.2, 2.3, 2.6_

  - [x] 1.3 Add `.glass-depth-1` and `.glass-depth-2` depth layer classes
    - `.glass-depth-1`: `var(--glass-bg-d1)` bg, `var(--glass-bdr-d1)` border, `var(--glass-shd-d1)` shadow
    - `.glass-depth-2`: `var(--glass-bg-d2)` bg, `var(--glass-bdr-d2)` border, `var(--glass-shd-d2)` shadow
    - Add `.glass-depth-2:hover` that lifts shadow to depth-1 value within 200 ms
    - File: `src/main.css`
    - _Requirements: 3.1, 3.7_

  - [x] 1.4 Add `.card-3d` perspective-transform class
    - Idle state: `perspective(1000px) rotateX(1.5deg) rotateY(1deg)`, `transition: 400ms ease-out`
    - `:hover` and `:focus-within`: `rotateX(0deg) rotateY(0deg) translateY(-4px) scale(1.02)`
    - File: `src/main.css`
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [x] 1.5 Add `@media (prefers-reduced-motion: reduce)` override block
    - Suppress `animation: none !important` on `.animate-pulse`, `.animate-bounce`, `.animate-spin`
    - Suppress `transition: none !important` on `.glass-card`, `.glass-card:hover`, `.glass-depth-2:hover`
    - Suppress `transform: none !important` on `.glass-card:hover`
    - Suppress all `card-3d` transforms, perspective, and transitions to none
    - Suppress `*:hover { transform: none !important }` general rule
    - Do NOT set `background-color`, `border-color`, or `box-shadow` to none in this block
    - File: `src/main.css`
    - _Requirements: 1.4, 2.4, 2.5, 4.5, 12.1, 12.2_


- [x] 2. Redesign `landing.jsx` — dark background, scroll-aware navbar, glass cards
  - [x] 2.1 Replace root wrapper background and orb decorations in `landing.jsx`
    - Change root `<div>` from `bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50`
      to `bg-gradient-to-br from-[#0a0f2e] via-[#1a0a3e] to-[#0d1b4b]`
    - Replace existing orb divs with 3 larger orbs (`w-96 h-96`, `blur-3xl`) using
      `from-violet-600/35 to-indigo-600/35`, `from-blue-700/30 to-purple-700/30`,
      and `from-indigo-500/25 to-violet-500/25`; add `aria-hidden="true"` wrapper
    - Remove floating-particle divs (they use light colors invisible on dark bg)
    - File: `src/components/common/landing.jsx`
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [x] 2.2 Add scroll-aware navbar state and apply dark glass navbar classes
    - Add `const [scrolled, setScrolled] = React.useState(false)` and a `useEffect`
      scroll listener (`window.scrollY > 0`) with `{ passive: true }` and cleanup
    - Replace `<nav>` classes `bg-white/70 backdrop-blur-lg border-white/30 shadow-xl`
      with `border-b transition-all duration-300` plus conditional: unscrolled =
      `bg-white/5 backdrop-blur-md border-white/10 shadow-lg`; scrolled =
      `bg-black/30 backdrop-blur-xl border-white/20 shadow-2xl`
    - Update nav link default text from `text-gray-900`/`text-gray-600` → `text-white/90`
    - Update nav link hover from `hover:text-blue-600 hover:bg-blue-50/...` →
      `hover:text-white hover:bg-white/10`; remove `transform hover:scale-105` (handled globally)
    - Update brand gradient from `from-blue-600 via-purple-600 to-pink-600` →
      `from-blue-300 via-purple-300 to-pink-300`
    - Update authenticated "Welcome back" text: `text-gray-600` → `text-white/80`,
      `text-gray-900` → `text-white`
    - File: `src/components/common/landing.jsx`
    - _Requirements: 6.1, 6.2, 6.3, 5.4, 5.5_

  - [x] 2.3 Update hero section text colors and secondary CTA button
    - Change `<h1>` from `text-gray-900` → `text-white`
    - Change body `<p>` from `text-gray-600` → `text-white/70`
    - Update "Learn More" / "View All Events" inner `<span>` from
      `bg-white/80 ... text-gray-700 hover:text-gray-900` →
      `bg-white/10 ... text-white/80 hover:text-white`
    - File: `src/components/common/landing.jsx`
    - _Requirements: 5.1, 5.2, 11.3_

  - [x] 2.4 Apply `glass-card glass-depth-1 glass-card-shimmer` to stats cards and feature cards
    - Stats cards (3×): replace `bg-white/80 backdrop-blur-lg border-white/30` with
      `glass-card glass-depth-1 glass-card-shimmer`; label text `text-gray-600` → `text-white/70`
    - Features section heading/body: `text-gray-900` → `text-white`, `text-gray-600` → `text-white/70`
    - Feature cards (6×): replace `bg-white/80 backdrop-blur-lg border-white/30` with
      `glass-card glass-depth-1 glass-card-shimmer`; h3 `text-gray-900` → `text-white`;
      p `text-gray-600` → `text-white/70`
    - File: `src/components/common/landing.jsx`
    - _Requirements: 2.1, 3.6, 5.1, 5.2_

  - [x] 2.5 Restyle featured events section and footer
    - Featured events wrapper: `bg-white/50 backdrop-blur-sm` → `bg-white/5 backdrop-blur-sm`
    - Section headings/body: `text-gray-900` → `text-white`, `text-gray-600` → `text-white/70`
    - Event cards (3×): replace `bg-white rounded-3xl border-gray-100` with
      `glass-card glass-depth-1 overflow-hidden rounded-3xl`; h3 `text-gray-900` → `text-white`;
      meta text `text-gray-600` → `text-white/70`; category chip `bg-white/90 text-blue-600` →
      `bg-blue-500/30 text-blue-200 border border-blue-400/40`
    - Footer: `bg-white/80 backdrop-blur-lg border-white/30` →
      `bg-white/5 backdrop-blur-lg border-white/10`; `text-gray-600` → `text-white/70`;
      footer links/copyright `text-gray-500` → `text-white/50 hover:text-white/80`;
      brand gradient updated to light tones (`from-blue-300 via-purple-300 to-pink-300`)
    - File: `src/components/common/landing.jsx`
    - _Requirements: 2.1, 3.6, 5.2, 5.6, 6.3, 6.4_


- [x] 3. Redesign `signin.jsx` — dark background, glass auth card, dark inputs
  - [x] 3.1 Replace root wrapper background and update orb colors in `signin.jsx`
    - Change root `<div>` from `bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50` →
      `bg-gradient-to-br from-[#0a0f2e] via-[#1a0a3e] to-[#0d1b4b]`
    - Update orb gradient colors: first orb `from-blue-400/30 to-purple-400/30` →
      `from-violet-600/35 to-indigo-600/35`; second orb `from-pink-400/30 to-orange-400/30` →
      `from-blue-700/30 to-purple-700/30`; add `aria-hidden="true"` to orb wrapper
    - Remove floating-particle divs
    - File: `src/components/common/signin.jsx`
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [x] 3.2 Restyle back button, auth form container, labels, and divider
    - Back button: `bg-white/80 hover:bg-white/90 text-gray-700 border-white/30` →
      `bg-white/10 hover:bg-white/20 text-white/90 border-white/20 backdrop-blur-md`
    - Auth form container `<div>`: `bg-white/80 backdrop-blur-lg border-white/30` →
      `glass-card glass-depth-1 glass-card-shimmer`
    - Form labels: `text-gray-700` → `text-white/80`
    - Divider lines: `border-gray-200` → `border-white/20`; "or" text: `text-gray-500` →
      `text-white/40`
    - File: `src/components/common/signin.jsx`
    - _Requirements: 2.1, 5.1, 6.5, 9.4_

  - [x] 3.3 Restyle form inputs, social buttons, and toggle/forgot-password links
    - All `<input>` and `<select>`: replace `border-gray-200 bg-white/50 backdrop-blur-sm
      focus:ring-purple-500` with `bg-white/10 border-white/20 text-white
      placeholder-white/40 backdrop-blur-sm focus:ring-purple-400 focus:border-purple-400`
    - Google button: `bg-white hover:bg-gray-50 border-gray-200 text-gray-700` →
      `bg-white/10 hover:bg-white/20 border-white/20 text-white/90`
    - Facebook button: `bg-blue-600 hover:bg-blue-700` → `bg-blue-600/70 hover:bg-blue-600
      border border-blue-400/30 text-white`
    - Toggle mode text: `text-gray-600` → `text-white/70`; toggle link:
      `text-purple-600 hover:text-purple-700` → `text-purple-300 hover:text-purple-200`
    - Forgot password: `text-gray-600 hover:text-gray-800` → `text-white/50 hover:text-white/80`
    - File: `src/components/common/signin.jsx`
    - _Requirements: 5.1, 5.2, 9.3, 11.4_


- [ ] 4. Redesign `Dashboard.jsx` — dark bg, `useReducedMotion` hook, glass event cards, glass UI, dark modals
  - [x] 4.1 Add `useReducedMotion` hook and replace root wrapper background + orbs
    - Define `useReducedMotion` hook inline at the top of `Dashboard.jsx` (uses
      `React.useState` + `window.matchMedia` + `React.useEffect` change listener with cleanup)
    - Replace root `<div>` gradient classes: `from-gray-50 to-gray-100` →
      `from-[#0a0f2e] via-[#1a0a3e] to-[#0d1b4b]`
    - Add 3 dark orb `<div>` elements wrapped in `aria-hidden="true"` container
      (`pointer-events-none absolute inset-0 overflow-hidden`)
    - File: `src/components/Dashboard.jsx`
    - _Requirements: 1.1, 1.2, 4.5, 4.6_

  - [x] 4.2 Restyle header text, user info bar, and search/filter bar
    - Header h1 `text-gray-800` → `text-white`; subtitle p `text-gray-600` → `text-white/70`
    - User info bar `<div>`: `bg-white rounded-xl shadow-lg` → `glass-card glass-depth-2`;
      text classes `text-gray-600 text-gray-800` → `text-white/70 text-white`;
      admin badge `bg-purple-100 text-purple-800` →
      `bg-purple-500/30 text-purple-200 border border-purple-400/40`
    - Search bar outer wrapper: `bg-white rounded-2xl shadow-lg` → `glass-card glass-depth-2`
    - Search input: `border-gray-300 bg-gray-50` →
      `bg-white/10 border-white/20 text-white placeholder-white/40 focus:ring-purple-400 focus:border-purple-400`
    - Search icon: `text-gray-400` → `text-white/40`
    - Category select: `border-gray-300 bg-gray-50` →
      `bg-white/10 border-white/20 text-white focus:ring-purple-400 focus:border-purple-400`
    - Refresh button: `bg-gray-100 text-gray-700 hover:bg-gray-200` →
      `bg-white/10 border border-white/20 text-white/80 hover:bg-white/20`
    - Results count `text-gray-600` → `text-white/60`; Clear Filters `text-blue-600` →
      `text-blue-300 hover:text-white`
    - File: `src/components/Dashboard.jsx`
    - _Requirements: 5.1, 5.2, 9.4, 11.5, 11.6_

  - [x] 4.3 Restyle event cards with glass classes, conditional `card-3d`, and updated text/badge colors
    - Call `const prefersReducedMotion = useReducedMotion()` in component body
    - Event card wrapper: remove `bg-white rounded-2xl shadow-lg hover:shadow-xl
      hover:scale-105`; replace with
      `` `glass-card glass-depth-1 glass-card-shimmer ${prefersReducedMotion ? '' : 'card-3d'}` ``
    - Card h3 `text-gray-900` → `text-white`; meta `text-gray-600` → `text-white/70`;
      category `text-blue-600` → `text-blue-300`; description `text-gray-500` →
      `text-white/50`
    - Price badge: `bg-white bg-opacity-90 backdrop-blur-sm text-gray-800` →
      `bg-black/40 backdrop-blur-sm text-white border border-white/20`
    - Add `aria-label` to event placeholder `<div>` (no image):
      value = `"Event image placeholder for " + event.title`
    - File: `src/components/Dashboard.jsx`
    - _Requirements: 2.1, 3.2, 4.1, 4.2, 4.3, 5.1, 5.2, 12.4_

  - [x] 4.4 Restyle loading/empty states
    - Loading container: wrap spinner + text inside `glass-card glass-depth-1 p-12 text-center`
    - Spinner border: `border-b-2 border-blue-500` → `border-b-2 border-blue-300`
    - Loading h3 `text-gray-900` → `text-white`; p `text-gray-500` → `text-white/60`
    - Empty-state container: same glass-card wrapper treatment
    - Empty h3 `text-gray-900` → `text-white`; p `text-gray-500` → `text-white/60`
    - "Clear Filters" button in empty state: `bg-blue-500` → `bg-blue-500/70 border border-blue-400/30`
    - File: `src/components/Dashboard.jsx`
    - _Requirements: 10.1, 10.2, 10.5, 10.6_

  - [-] 4.5 Restyle Create and Update Event admin modals
    - Modal overlay: `bg-black bg-opacity-50` → `bg-black/70 backdrop-blur-sm`
    - Modal dialog: `bg-white rounded-2xl shadow-2xl` →
      `glass-card glass-depth-1 glass-card-shimmer bg-indigo-950/90`
    - Modal h2 `text-gray-800` → `text-white`; close icon button
      `text-gray-500 hover:text-gray-700` → `text-white/50 hover:text-white transition-colors duration-150`
    - Form labels: `text-sm font-medium text-gray-700` → `text-sm font-medium text-white/80`
    - Form inputs: `border-gray-300 focus:ring-blue-500` →
      `bg-white/10 border-white/20 text-white placeholder-white/40 focus:ring-purple-400 focus:border-purple-400`
    - Cancel button: `border border-gray-300 text-gray-700 hover:bg-gray-50` →
      `bg-white/10 border border-white/20 text-white hover:bg-white/20`
    - Submit button: keep existing gradient; add
      `shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)]`
    - Apply same changes to Update Event modal
    - File: `src/components/Dashboard.jsx`
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7_


- [ ] 5. Checkpoint — verify CSS foundation and first three pages
  - Ensure all tests pass. Run the project (`npm run dev` in `Tickets/frontend/events`) and
    visually confirm: dark background visible on Landing, SignIn, and Dashboard; glass cards
    glow against the dark canvas; navbar darkens on scroll; no white/gray fallback screens.
    Ask the user if questions arise before continuing.

- [ ] 6. Redesign `Booking.jsx` — dark bg, glass seat grid, glass sidebar, cancel modal
  - [ ] 6.1 Replace root wrapper background and add orbs in `Booking.jsx`
    - Change root `<div>` gradient: `from-gray-50 to-gray-100` →
      `from-[#0a0f2e] via-[#1a0a3e] to-[#0d1b4b]`
    - Add 3 dark orb divs in `aria-hidden="true"` wrapper
    - Update back button: `text-gray-600 hover:text-gray-800` → `text-white/70 hover:text-white`
    - Header h1 `text-gray-800` → `text-white`; p `text-gray-600` → `text-white/70`
    - File: `src/components/Booking.jsx`
    - _Requirements: 1.1, 1.2, 5.1, 11.3_

  - [ ] 6.2 Restyle event details panel and seat selection section text
    - Event details panel `<div>`: `bg-white rounded-2xl shadow-lg` → `glass-card glass-depth-2`
    - Event title h2 `text-gray-900` → `text-white`; meta icons/text `text-gray-600` →
      `text-white/70`; sub-labels `text-gray-500` → `text-white/50`
    - "About this Event" h3 `text-gray-900` → `text-white`; description p `text-gray-600` →
      `text-white/70`
    - "Select Your Seats" h3 `text-gray-900` → `text-white`; seat legend span text →
      `text-white/70`
    - Update seat legend color swatches to match new seat styles (see 6.3)
    - Price badge in event image: `bg-white bg-opacity-90 backdrop-blur-sm text-gray-800` →
      `bg-black/40 backdrop-blur-sm text-white border border-white/20`
    - File: `src/components/Booking.jsx`
    - _Requirements: 3.3, 5.1, 5.2_

  - [ ] 6.3 Restyle seat grid container, STAGE indicator, and `getSeatStyling` button classes
    - Seat grid container: `bg-gray-50 p-6 rounded-xl` → `glass-card glass-depth-2 p-6 rounded-xl`
    - Seat count info text `text-gray-600` → `text-white/60`
    - STAGE indicator: `bg-gray-800 text-white px-8 py-2 rounded-lg` →
      `bg-white/10 backdrop-blur-sm text-white/90 border border-white/20 px-8 py-2 rounded-lg`
    - In `getSeatStyling`: available state `bg-gray-200 text-gray-700 hover:bg-gray-300
      hover:scale-105` → `bg-white/15 text-white/80 border border-white/20 hover:bg-white/30
      hover:border-white/40 focus-visible:outline focus-visible:outline-2
      focus-visible:outline-offset-2 focus-visible:outline-blue-400`
    - Selected state `bg-blue-500 text-white hover:bg-blue-600 scale-110 shadow-lg` →
      `bg-blue-500/70 text-white border border-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.5)] scale-110`
    - Booked state `bg-red-200 text-red-800 cursor-not-allowed opacity-50` →
      `bg-red-500/20 text-red-300/60 border border-red-500/30 cursor-not-allowed
      opacity-50 pointer-events-none`
    - File: `src/components/Booking.jsx`
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

  - [ ] 6.4 Restyle booking summary sidebar and cancel booking modal
    - Summary sidebar `<div>`: `bg-white rounded-2xl shadow-lg` →
      `glass-card glass-depth-1 glass-card-shimmer`
    - h3 `text-gray-900` → `text-white`; row labels `text-gray-600` → `text-white/70`;
      row values → `text-white`; dividers `border-b` → `border-white/10`
    - Total label/value: → `text-white`; total value `text-blue-600` → `text-blue-300`
    - Confirmed booking status block: `bg-green-50 border-green-200` →
      `bg-green-500/15 border border-green-400/30`; text `text-green-800 text-green-700` →
      `text-green-300 text-green-200`
    - Confirm button: keep existing gradient; add glow
      `shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)]`
    - Helper text `text-gray-500` → `text-white/50`; bullet info text `text-gray-500` → `text-white/50`
    - Cancel modal overlay: `bg-black bg-opacity-50` → `bg-black/70 backdrop-blur-sm`
    - Cancel modal dialog: `bg-white rounded-2xl shadow-2xl` →
      `glass-card glass-depth-1 glass-card-shimmer bg-indigo-950/90`
    - Cancel modal h3 `text-gray-800` → `text-white`; close button
      `text-gray-500 hover:text-gray-700` → `text-white/50 hover:text-white`
    - Body text `text-gray-600` → `text-white/70`; booking info block `bg-gray-50 p-4 rounded-lg` →
      `bg-white/10 rounded-lg p-4`; info text `text-gray-700` → `text-white/80`
    - Warning `text-red-600` → `text-red-300`
    - "Keep Booking" button: `border-gray-300 text-gray-700 hover:bg-gray-50` →
      `bg-white/10 border-white/20 text-white hover:bg-white/20`
    - "Yes, Cancel" button: keep red gradient; add `border border-red-400/30`
    - File: `src/components/Booking.jsx`
    - _Requirements: 3.3, 5.1, 5.2, 8.1, 11.1_

