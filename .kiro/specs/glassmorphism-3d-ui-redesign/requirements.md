# Requirements Document

## Introduction

This feature delivers a full-site glassmorphism + 3D UI redesign for EventHub — a React 19 / Tailwind CSS v4 ticketing application. The redesign unifies the partial glass aesthetic already present on the Landing and SignIn pages, extends it consistently across the Dashboard, Booking, PaymentDetails, and Profile pages, and layers in genuine 3D depth cues (perspective transforms, tiered glass cards, soft multi-stop shadows, light-refraction simulation, hover lift). The background palette shifts from light pastels to a deep navy/indigo/violet gradient so glass elements can glow against a dark canvas. All changes are implemented exclusively through Tailwind CSS v4 utility classes and custom CSS in `main.css` — no new dependencies are added. All existing functionality (routing, authentication, booking flow, admin CRUD, seat selection) is preserved and all text meets WCAG AA contrast. Users who prefer reduced motion receive a static, non-animated fallback.

---

## Glossary

- **UI**: The complete set of visible React components rendered in the browser.
- **Glass_Card**: A UI surface styled with a semi-transparent background, `backdrop-filter: blur`, a subtle translucent border, and a layered box-shadow to simulate depth.
- **Background_Layer**: The full-viewport gradient that sits behind all page content. Currently `bg-gradient-to-br from-gray-50 to-gray-100` on Dashboard/Booking/PaymentDetails/Profile; currently `bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50` on Landing/SignIn.
- **Dark_Background**: The replacement Background_Layer: a deep navy-to-indigo-to-deep-blue gradient (e.g. `from-[#0a0f2e] via-[#1a0a3e] to-[#0d1b4b]`), applied identically on all six pages.
- **Depth_Layer**: A visual distinction between foreground Glass_Cards (higher opacity, brighter border, deeper shadow) and background Glass_Cards (lower opacity, dimmer border, lighter shadow), creating a perceived z-axis.
- **Orb**: An absolutely-positioned blurred radial gradient circle used as an ambient-glow background decoration.
- **Hover_Lift**: A CSS transition that translates a card upward by approximately 8px and increases its shadow on `hover`, simulating the card rising from the page.
- **Refraction_Shimmer**: A CSS `::before` pseudo-element gradient overlay (white → transparent, angled top-left to bottom-right) on Glass_Cards that simulates light bending through glass.
- **Perspective_Transform**: A CSS `perspective` + `rotateX`/`rotateY` applied to a card container to give it a subtle 3D tilt at idle, removed on hover.
- **Reduced_Motion**: The `prefers-reduced-motion: reduce` media query. Users matching this query receive no transitions, animations, or transforms.
- **WCAG_AA**: Web Content Accessibility Guidelines 2.1 Level AA — requires a minimum contrast ratio of 4.5:1 for normal text and 3:1 for large text (≥ 24 px or bold ≥ 18.67 px) against its background.
- **Focus_Ring**: A visible `focus-visible` outline applied to interactive elements on keyboard focus, meeting WCAG 2.1 SC 2.4.11 (minimum 3:1 contrast against adjacent colors).
- **Dashboard**: The `Dashboard.jsx` component — authenticated events grid with search/filter and admin CRUD modals.
- **Booking**: The `Booking.jsx` component — seat selection grid and booking summary sidebar.
- **PaymentDetails**: The `PaymentDetails.jsx` component — post-booking confirmation page.
- **Profile**: The `Profile.jsx` component — user profile card, account info, and activity summary.
- **Landing**: The `landing.jsx` component — public landing page with hero, features, featured events, and footer.
- **SignIn**: The `signin.jsx` component — combined sign-in/sign-up authentication form.
- **Admin_Modal**: The create-event and update-event modal dialogs rendered inside Dashboard.
- **Seat_Grid**: The interactive seat-selection button grid inside Booking.
- **main.css**: The single CSS entry point at `Tickets/frontend/events/src/main.css`.

---

## Requirements

### Requirement 1: Dark Deep-Gradient Background Across All Pages

**User Story:** As a user, I want every page to share the same rich dark background, so that the glass UI elements stand out with a glowing, premium feel.

#### Acceptance Criteria

1. THE UI SHALL apply the Dark_Background (a deep navy-to-indigo-to-deep-blue gradient using the same CSS gradient stops) to the root wrapper of all six pages — Landing, SignIn, Dashboard, Booking, PaymentDetails, and Profile — replacing all current light-pastel and gray gradients.
2. WHEN the Dark_Background is applied on any page, THE UI SHALL render between 3 and 6 Orbs as absolutely-positioned, blurred (blur radius ≥ 20 px) radial-gradient circles whose hue values fall within the purple-to-blue spectrum (HSL hue 220°–280°) at 30%–40% opacity.
3. WHILE the user has not set `prefers-reduced-motion: reduce`, THE UI SHALL animate each Orb with a looping `pulse` or `float` keyframe animation with a cycle duration between 2 s and 6 s.
4. IF the user has set `prefers-reduced-motion: reduce`, THEN THE UI SHALL render Orbs as static elements with no animation or transform applied.
5. THE Dark_Background gradient stops SHALL be identical across all six pages so the visual identity is seamless during navigation — no page shall use a perceptibly different background hue or direction.

---

### Requirement 2: Unified Glass Card System

**User Story:** As a user, I want all content cards, panels, and containers to use a consistent glassmorphism treatment, so that the interface feels cohesive no matter which page I am on.

#### Acceptance Criteria

1. THE UI SHALL apply Glass_Card styling — a semi-transparent dark surface, `backdrop-filter: blur` of at least `16px`, a translucent white border, and a multi-stop box-shadow — to every major content surface across all six pages, including: event cards, booking summary panels, profile card, account info panel, activity summary, payment confirmation blocks, search/filter bar, admin CRUD modals, and the auth form container on SignIn.
2. THE UI SHALL define the Glass_Card style as a single reusable CSS class in `main.css` so that individual components apply it without duplicating property declarations.
3. WHEN a Glass_Card contains interactive content (an element with a click, hover, or focus handler), THE UI SHALL apply a Hover_Lift effect — approximately 8 px upward translation, increased box-shadow depth, and slightly brighter border — with a smooth easing transition of 300 ms duration.
4. WHILE the user has not set `prefers-reduced-motion: reduce`, THE UI SHALL animate the Hover_Lift transition on all interactive Glass_Cards.
5. IF the user has set `prefers-reduced-motion: reduce`, THEN THE UI SHALL suppress the vertical translation on hover and retain only the box-shadow and border-color change, so visual feedback is preserved without motion.
6. THE UI SHALL include a Refraction_Shimmer pseudo-element on Glass_Cards — a diagonal white-to-transparent gradient overlay occupying the top-left quadrant of the card — defined in `main.css` and toggled via a dedicated CSS class.

---

### Requirement 3: 3D Depth Layering

**User Story:** As a user, I want UI surfaces to feel stacked at different depths, so that the interface communicates visual hierarchy through genuine 3D perception.

#### Acceptance Criteria

1. THE UI SHALL define two Depth_Layer CSS classes in `main.css`: a foreground class (higher white-alpha background ≈ 15%, brighter white-alpha border ≈ 25%, box-shadow `0 8px 32px rgba(0,0,0,0.18)`) and a background class (lower white-alpha background ≈ 8%, dimmer white-alpha border ≈ 12%, box-shadow `0 2px 8px rgba(0,0,0,0.08)`).
2. THE Dashboard event cards SHALL use the foreground Depth_Layer class, and the outer page wrapper/container SHALL use the background Depth_Layer class, so cards visually float in front of the page background.
3. THE Booking component SHALL apply the foreground Depth_Layer class to the booking summary sidebar and the background Depth_Layer class to the event details panel, establishing a clear foreground/background relationship.
4. THE PaymentDetails component SHALL apply the foreground Depth_Layer class to the success status block and booking summary card, and the background Depth_Layer class to the event details card.
5. THE Profile component SHALL apply the foreground Depth_Layer class to the profile card and the background Depth_Layer class to the account information and activity summary panels.
6. WHERE the Landing page renders stats cards, feature cards, or featured event cards, THE UI SHALL apply the foreground Depth_Layer class to each.
7. WHEN a background Depth_Layer card is hovered, THE UI SHALL transition its box-shadow to the foreground Depth_Layer shadow value (`0 8px 32px rgba(0,0,0,0.18)`) within 200 ms to visually lift it forward; foreground Depth_Layer cards SHALL maintain their existing shadow on hover.

---

### Requirement 4: Perspective Transform on Event Cards (Dashboard)

**User Story:** As a user browsing events, I want event cards to have a subtle 3D tilt on idle and flatten on hover, so that the grid feels alive and spatial without being distracting.

#### Acceptance Criteria

1. THE Dashboard event cards SHALL apply an idle Perspective_Transform (approximately 1°–2° tilt on both X and Y axes with a perspective depth of 1000 px) via a dedicated CSS class defined in `main.css`.
2. WHEN a user hovers a Dashboard event card, THE UI SHALL transition the Perspective_Transform to the identity state (0° tilt on both axes) combined with the Hover_Lift (4 px upward translation and 1.02 scale), giving the impression the card levels and pops forward.
3. WHEN a Dashboard event card receives keyboard focus, THE UI SHALL apply the same flattened transform and Hover_Lift as hover, so keyboard users receive the same spatial feedback.
4. THE idle-to-hover and hover-to-idle transitions SHALL complete within 400 ms using an ease-out timing function.
5. IF the user has set `prefers-reduced-motion: reduce`, THEN THE UI SHALL not apply the Perspective_Transform or any transition/transform, rendering the card flat and static at all times.
6. WHEN the Perspective_Transform class is applied to a card, it SHALL produce both the idle tilt and the hover-flatten behavior; when the class is absent, the card SHALL render flat with no transition — making the behavior fully togglable by adding or removing the class in JSX.

---

### Requirement 5: Consistent Text Legibility on Dark Background

**User Story:** As a user, I want all text to remain readable against the dark background, so that I can consume information without strain and the app remains accessible.

#### Acceptance Criteria

1. THE UI SHALL replace all Tailwind heading and body text classes that produce dark-on-light text (specifically `text-gray-700`, `text-gray-800`, `text-gray-900`) across Dashboard, Booking, PaymentDetails, and Profile with white text — `text-white` for large headings (≥ 24 px or bold ≥ 18.67 px) and `text-white/90` for standard body text.
2. THE UI SHALL replace Tailwind secondary and metadata text classes that produce mid-gray-on-light text (specifically `text-gray-500`, `text-gray-600`) across Dashboard, Booking, PaymentDetails, and Profile with `text-white/70`.
3. WHEN any text is rendered on a Glass_Card surface, THE UI SHALL ensure the computed contrast ratio between the text color and the composited card-plus-Dark_Background color meets WCAG_AA: 4.5:1 minimum for body text and 3:1 minimum for large headings.
4. THE Landing Navbar link text and brand name SHALL use high-opacity white (≥ 90% opacity) in their default state so they are legible against the Dark_Background.
5. WHEN a Landing Navbar link is hovered or focused, THE UI SHALL change the link text to full-opacity white to provide a visible interaction state.
6. THE UI SHALL replace all text nodes in the Landing footer section that use dark-on-light classes with `text-white/70` so they remain legible on the Dark_Background.
7. IF any admin badge, category chip, role badge, or status label is rendered using a light-background Tailwind color class (any `*-50`, `*-100`, or `*-200` background), THEN THE UI SHALL replace it with a glass-tinted variant: a semi-transparent colored background (≈ 30% opacity), light-colored text (≈ 80%–100% opacity of the same hue), and a semi-transparent border, achieving ≥ 4.5:1 contrast for the text.

---

### Requirement 6: Glassmorphism Navigation Bar

**User Story:** As a user, I want the navigation bar on the Landing page to reinforce the glassmorphism theme against the dark background, so that the header feels integrated with the overall design.

#### Acceptance Criteria

1. THE Landing Navbar SHALL render with a dark, semi-transparent glassmorphism background (low white-alpha fill, `backdrop-filter: blur`, and a subtle translucent bottom border) so it visually integrates with the Dark_Background rather than appearing as an opaque white bar.
2. WHEN the page is scrolled more than 0 px, THE Landing Navbar SHALL increase its backdrop-blur intensity and border opacity compared to its unscrolled state, creating a perceptible visual distinction between the scrolled and unscrolled states.
3. THE Landing Navbar brand name text SHALL use a light gradient (blue → purple → pink in light tones, e.g., approximately `blue-300` → `purple-300` → `pink-300`) so the gradient text remains visible against the Dark_Background.
4. THE Landing footer SHALL render with a very low-opacity semi-transparent dark background, `backdrop-filter: blur`, and a subtle translucent top border, visually matching the Dark_Background aesthetic.
5. IF the SignIn page renders a back-navigation button against the Dark_Background, THEN THE UI SHALL style it with a dark semi-transparent fill, `backdrop-filter: blur`, a translucent border, and white/90 text so it remains legible and visually consistent with the glassmorphism theme.

---

### Requirement 7: Seat Grid Visual Upgrade (Booking)

**User Story:** As a user selecting seats, I want the seat grid to use glass-styled seats so that the selection experience feels consistent with the rest of the redesigned UI.

#### Acceptance Criteria

1. THE Booking Seat_Grid background container SHALL render as a Glass_Card using the background Depth_Layer class, replacing the current solid light-gray background.
2. THE Seat_Grid available-seat buttons SHALL render with a low-opacity semi-transparent white background, a translucent white border, and white/80 text in their default state; on hover they SHALL increase background opacity and border opacity.
3. THE Seat_Grid selected-seat buttons SHALL render with a medium-opacity blue background, a brighter blue border, white text, and a blue box-shadow glow effect.
4. THE Seat_Grid booked-seat buttons SHALL render with a low-opacity red background, a translucent red border, muted red text, reduced opacity, and SHALL have pointer-events and keyboard focus disabled so they cannot be activated.
5. THE "STAGE" indicator SHALL render with a dark semi-transparent glassmorphism background, a translucent border, and white/90 text, replacing the current opaque dark background.
6. WHEN a Seat_Grid available or selected button receives keyboard focus, THE UI SHALL apply a Focus_Ring that achieves at least 3:1 contrast ratio (per WCAG 2.1 SC 2.4.11) against both the button surface and the surrounding seat grid background.

---

### Requirement 8: Success / Confirmation States

**User Story:** As a user who has completed a booking, I want the confirmation screen to use glass styling so that the celebratory state feels premium and consistent.

#### Acceptance Criteria

1. THE PaymentDetails page SHALL display a success state WHILE the booking data passed via navigation state is present and valid.
2. WHILE the success state is active, THE PaymentDetails success status block SHALL render as a Glass_Card with a green-tinted semi-transparent background (≈ 20% opacity green) and a translucent green border, replacing the current opaque white background.
3. WHILE the success state is active, THE PaymentDetails booking-confirmed inner badge SHALL render with a green-tinted semi-transparent background, a translucent green border, and light green text (sufficient to meet WCAG_AA contrast on the green-tinted glass surface).
4. WHILE the success state is active, THE PaymentDetails important-information panel SHALL render with a yellow-tinted semi-transparent background (≈ 15% opacity yellow), a translucent yellow border, and light yellow text (sufficient to meet WCAG_AA contrast on the yellow-tinted glass surface).
5. WHILE the success state is active, THE CheckCircle icon SHALL have a green glow filter applied (e.g. `drop-shadow` with a green rgba value) so it appears to emit light.
6. THE booking-confirmed list items (✓-prefixed lines) SHALL use light green text with sufficient contrast (≥ 4.5:1) against the green-tinted Glass_Card background.

---

### Requirement 9: Admin Modal Glassmorphism

**User Story:** As an admin creating or editing events, I want the modal dialogs to use the glassmorphism treatment so that the admin workflow does not break the visual theme.

#### Acceptance Criteria

1. THE Admin_Modal overlay SHALL render with a dark semi-transparent backdrop (≥ 60% black opacity) and a `backdrop-filter: blur` effect so the page content behind the modal is visible but de-emphasized.
2. THE Admin_Modal dialog container SHALL render as a Glass_Card with a deep dark semi-transparent background (e.g. dark indigo at ≈ 90% opacity), a `backdrop-filter: blur` of at least `24px`, a translucent white border, and a large, soft box-shadow.
3. THE Admin_Modal form inputs SHALL render with a dark semi-transparent fill, a translucent white border, white text, light-colored placeholder text, and a purple-toned focus ring, replacing all current light-background input styles.
4. THE Admin_Modal form field labels SHALL use high-opacity white text (≥ 80% opacity), replacing all current dark-on-light label styles.
5. WHEN the Admin_Modal close button is hovered, THE UI SHALL transition its icon color to full-opacity white from a lower-opacity starting state within 150 ms.
6. THE Admin_Modal primary submit button SHALL retain its existing color gradient and SHALL add a soft glowing box-shadow on both its default state and its hover state to make the CTA visually prominent.
7. THE Admin_Modal cancel/secondary button SHALL render with a translucent dark surface, a translucent white border, and white text so it is legible against the dark modal background.

---

### Requirement 10: Loading and Empty States

**User Story:** As a user waiting for data or seeing an empty result, I want loading spinners and empty-state illustrations to be styled consistently with the glass theme, so that there are no jarring plain-white fallback screens.

#### Acceptance Criteria

1. THE Dashboard loading state container SHALL use the Dark_Background and render the spinner and accompanying text inside a Glass_Card using the foreground Depth_Layer class, so there is no light-gray fallback screen visible.
2. THE Dashboard empty-state container SHALL use the Dark_Background and render the empty-state icon and copy text inside a Glass_Card using the foreground Depth_Layer class.
3. THE Profile loading state container SHALL use the Dark_Background and render the spinner and accompanying text inside a Glass_Card using the foreground Depth_Layer class.
4. THE PaymentDetails loading state container SHALL use the Dark_Background and render the spinner and accompanying text inside a Glass_Card using the foreground Depth_Layer class.
5. WHEN a loading spinner is displayed, THE UI SHALL render the spinner with a light blue border color (e.g. `border-blue-300`) so it is visible against the dark Glass_Card surface.
6. THE empty-state primary heading text SHALL use high-opacity white (≥ 90% opacity) and the description text SHALL use medium-opacity white (≈ 60% opacity) to maintain hierarchy on the dark background.

---

### Requirement 11: Interactive Buttons and CTA Elements

**User Story:** As a user, I want all primary action buttons (Book Now, Confirm Booking, Sign In, Save Changes) to have a glowing gradient style consistent with the dark theme, so that calls-to-action feel vivid and inviting.

#### Acceptance Criteria

1. THE "Book Now" and "Confirm Booking" primary action buttons SHALL retain their existing blue-to-purple gradient fill and SHALL add a visible blue-purple box-shadow glow in both their default and hover states, with the hover glow being more intense than the default.
2. THE Profile logout button SHALL render with a muted semi-transparent red background and a translucent red border in its default state, transitioning to a more vivid red with a red glow box-shadow on hover.
3. THE "Back to Dashboard" and "Back to Events" back-navigation links SHALL use medium-opacity white text (≈ 70% opacity) in their default state and transition to full-opacity white on hover, providing sufficient contrast against the Dark_Background.
4. WHEN any keyboard-focusable interactive element (button, link, or form control) receives keyboard focus, THE UI SHALL render a Focus_Ring achieving at least 3:1 contrast (WCAG 2.1 SC 2.4.11) against both the element's surface and the surrounding background.
5. THE Dashboard search input and category filter dropdown SHALL render with a dark semi-transparent fill, a translucent white border, white text, and light-colored placeholder text; on focus they SHALL display a purple-toned focus ring.
6. THE Dashboard refresh button SHALL render with a dark semi-transparent fill, a translucent white border, and white/80 text; on hover it SHALL increase its background opacity slightly.
7. THE label text of every button and navigation link SHALL achieve at least 4.5:1 contrast ratio against its button/link background in all interactive states (default, hover, focus, disabled).

---

### Requirement 12: Accessibility and Reduced-Motion Compliance

**User Story:** As a user with vestibular disorders or motion sensitivity, I want all animations to be suppressible, so that the redesigned UI does not cause discomfort.

#### Acceptance Criteria

1. THE `main.css` SHALL include a `@media (prefers-reduced-motion: reduce)` block that overrides `animation`, `transition`, and `transform` to `none` for every selector that declares those properties elsewhere in the stylesheet.
2. WHEN `prefers-reduced-motion: reduce` is active, THE UI SHALL NOT override `background-color`, `border-color`, or `box-shadow` with `none` or `unset` in the reduced-motion block, so that non-motion interactive feedback (color changes, shadow changes) is preserved.
3. THE UI SHALL use `focus-visible` (not `focus`) selectors for all Focus_Ring styles so that Focus_Rings appear for keyboard navigation but not for mouse or touch interaction.
4. WHEN an event card renders without a valid image (no `src` attribute or an empty `src` value), THE UI SHALL render the placeholder gradient element with an `aria-label` attribute whose value identifies it as a placeholder for the specific event (e.g., "Event image placeholder for [event title]").
5. THE Seat_Grid seat buttons SHALL each have a `title` attribute that states the seat number and its current status (one of: "available", "selected", or "booked"), and this behavior SHALL be preserved unchanged through the redesign.
6. THE rendered hit-target size of every button, link, and form control SHALL remain at or above 44 × 44 CSS pixels after all styling changes are applied.
