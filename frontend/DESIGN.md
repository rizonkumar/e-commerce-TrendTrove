# TrendTrove design system

Source of truth for the storefront's look. `src/styles/index.css` implements it; if the two disagree, this file wins.

## Discovery

- **Artifact:** ecommerce storefront (catalogue, product, bag, checkout, orders, account).
- **Audience:** shoppers in India buying everyday clothing on phones first; secondarily, engineers and recruiters reading the code.
- **Primary action:** find a piece, pick a size, add to bag, check out.
- **Adjectives:** editorial, precise, calm, confident, honest.
- **Essence:** printed lookbook, monochrome.

## Aesthetic and signature move

Editorial monochrome: paper and ink, hairline rules, square corners, wide uppercase display type, and one signal red used sparingly.

**Signature: lookbook captions.** Every product has a permanent catalogue number ("No. 014", numbered by date added, oldest first) set in mono above its name. A small red square, the _mark_, flags new stock, the current state and the brand's wordmark. The same caption grammar (mono, uppercase, tracked) labels sections, statuses and figures across the site, and it carries through to the 404 page ("No. 404 / Missing").

## Typography

| Role    | Face                                                | Notes                                                                |
| ------- | --------------------------------------------------- | -------------------------------------------------------------------- |
| Display | Archivo Variable, `wdth` 125, weight 760, uppercase | Headlines and the wordmark (`.display`)                              |
| Body    | Hanken Grotesk Variable                             | UI text and paragraphs                                               |
| Mono    | IBM Plex Mono 400/500                               | Captions, catalogue numbers, prices in tables, statuses (`.caption`) |

Scale: major third (1.25) from 16px, `text-2xs` 12px up to `text-4xl` 48.8px, with display sizes going above that via clamp. Use tabular figures (`.tabular`) for prices and counts.

## Colour (OKLCH, semantic roles only)

| Role                       | Light                       | Dark                 |
| -------------------------- | --------------------------- | -------------------- |
| paper (bg)                 | `0.982 0.003 85`            | `0.172 0.004 60`     |
| surface                    | `0.955 0.004 85`            | `0.212 0.005 60`     |
| surface-2                  | `0.925 0.005 85`            | `0.252 0.006 60`     |
| ink (fg)                   | `0.205 0.006 60`            | `0.935 0.004 85`     |
| muted                      | `0.47 0.007 60`             | `0.7 0.007 70`       |
| rule (border)              | `0.875 0.005 85`            | `0.31 0.006 60`      |
| accent (signal red)        | `0.565 0.205 29`            | `0.67 0.17 29`       |
| success / warning / danger | green 150, amber 70, red 22 | lighter, desaturated |

Distribution: around 90% paper and ink, with accent only on the mark, a few badges and focus rings. Buttons are ranked by fill (primary is ink, secondary is outlined, ghost is text), never coloured by meaning.

Dark mode is designed, not inverted: near-black warm paper, off-white ink, elevation by lighter surfaces, and a lighter, less saturated accent. Product photos are dimmed slightly (`brightness .92`) so white studio backgrounds don't glare. A no-flash script in `index.html` applies the theme before first paint; the choice is Light, Dark or System.

## Tokens

- Spacing: Tailwind's 4px base. Tight inside groups (2–3), generous between sections (16–28).
- Radius: `--radius-xs` 2px on controls; 0 everywhere else.
- Shadow: none. Depth comes from rules, surfaces and the scrim.
- Motion: `--ease-out` cubic-bezier(.2,.7,.2,1); 150ms for hover states, 200–280ms for overlays. Only transform and opacity animate.

## Craft decisions

- **Layout.** A 12-column grid at `lg`. Pages open with a caption and a display title over a full-width ink rule (`PageHeader`, `SectionHeading`). Two-up product grids on phones; filters move into a bottom sheet.
- **Components.** Each one has a full state matrix: hover, focus-visible (2px accent outline), active nudge, disabled, loading (spinner plus `aria-busy`), error (inline message tied with `aria-describedby`), selected (filled chip with `aria-pressed`).
- **Overlays.** Native `<dialog>` for the bag drawer, search, menu, filters and confirmations, animated with `@starting-style`. Only one overlay is open at a time (`ui-store`), and they close when the route changes.
- **Loading.** Skeletons match the final layout (product grid, product page, order list), with a shimmer that stops under reduced motion. A route progress bar covers lazy page loads.
- **Errors.** `ErrorState` comes with retry; route errors detect stale chunks after a deploy and offer a reload. The 404 page is a branded "out of stock" catalogue entry with search and new arrivals.
- **Iconography.** Hugeicons (free stroke set), a 1.5 stroke everywhere, wrapped in one `Icon` component.
- **Imagery.** Real product photography only, in a 13:15 frame. The second image shows on hover; there's no zoom or scale.
- **Accessibility.** WCAG 2.2 AA:
  - a skip link and visible focus;
  - targets of at least 40px (44px on primary actions);
  - labels on every field;
  - status shown by text and the mark, never colour alone;
  - combobox semantics in search and a radiogroup for star ratings;
  - `prefers-reduced-motion` respected.

## Slop audit (December 2026)

Artifact ecommerce; positioning editorial or premium-casual; adjectives editorial, precise, calm, confident and honest; aesthetic editorial monochrome; type Archivo Wide plus Hanken Grotesk plus Plex Mono; palette warm paper and ink plus signal red; signature lookbook captions.

None of the usual tells appear: no Inter, no indigo, no gradients, no glassmorphism, no blob radii, no stacked shadow and border, no bounce easing, no stock or AI imagery, no icon-tile feature cards.

Fixed during review:

- an orphan row in "New in" and related products;
- a hover-zoom on images;
- double rules in the filter panel, drawer and contact index;
- product captions wrapping on two-up mobile cards;
- 1.5px of horizontal overflow on phones from the centred header;
- a nested form at checkout;
- a duplicate "order placed" toast;
- copy that overclaimed (email sent, wishlist synced).

## Changelog

- 2.0.0: First version, written alongside the storefront rewrite.
