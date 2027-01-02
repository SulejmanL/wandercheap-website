# DESIGN.md — WanderCheap / Putuj jeftino (`wandercheap.com`)

Production design system contract for WanderCheap (bilingual EN/SR budget travel field guides, illustrated OSM city maps, and live EUR trip cost calculator). Benchmarked against **Airbnb** (warm photography-led restraint, single-tier card elevation, decisive focus states) and **Stripe** (tabular numerals on all financial math, strict single-accent CTA hierarchy).

---

## 1. Surface & Color Palette (Warm Editorial Linen)

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--color-paper` | `#faf7f2` | Primary page canvas (warm travel-journal linen) |
| `--color-surface` | `#ffffff` | Guide postcards, calculator receipt panels, inputs |
| `--color-cream` | `#f3ece1` | Inset callouts, newsletter bands, subtle pill backgrounds |
| `--color-sand-200` | `#e7dfd1` | Decorative `1px` card & table hairlines (non-interactive) |
| `--color-border-control` | `#877d6e` | Form inputs, selects, outline controls (`>= 3.9:1` WCAG 1.4.11 contrast) |
| `--color-ink` | `#1b2428` | Primary editorial serif & body copy (`14.8:1` on `#faf7f2`) |
| `--color-muted` | `#58656b` | Secondary descriptions, captions, placeholders (`5.6:1` on `#faf7f2`) |

---

## 2. Single-Voltage Brand Accents

Never swap button hues on hover (no `teal → terra` jumps). Each accent owns one semantic role:
- **Forest Teal (`--color-teal` `#3e6b5c` → hover/active `--color-teal-deep` `#2f5548`, tint `--color-teal-soft` `#eaf1ed`)**: Primary navigation, tool controls, active filter pills (`!text-white`), and primary site actions (`>= 5.9:1` white-text contrast).
- **Postmark Terracotta (`--color-terra` `#945d18` → hover `--color-terra-deep` `#7a4b10`, tint `--color-terra-soft` `#f8f0e2`)**: Conversion/partner booking CTAs, daily EUR budget stamps, and editorial kickers (`>= 5.47:1` white-text contrast).
- **Honey Rule (`--color-honey` `#c4893b`)**: Dashed airmail borders, icons, and decorative rules only—never use as a background under white text (`3.00:1` fails WCAG AA).

---

## 3. Typography & Tabular Math Discipline

- **Editorial Display (`--font-serif`)**: `Fraunces` (`500`, `600`, `700`, plus italic), tight negative tracking `-0.02em` on `h1` and `-0.018em` on `h2`.
- **UI & Long-Form Body (`--font-sans`)**: `Plus Jakarta Sans` (`400`, `500`, `600`, `700`), `1.05rem` prose at `1.78` line-height, capped at `68ch` measure.
- **Stamp Metadata (`--font-mono`)**: `JetBrains Mono` (`400`, `500`, `600`), reserved for IATA airport codes, timestamps, quick-fact kickers, and passport stamps.
- **Tabular Figures (`tabular-nums lining-nums`)**: Mandatory on all calculator totals, currency conversions, steppers, daily cost breakdowns, and comparison tables so digits never jitter horizontally when toggled.

---

## 4. Shape, Elevation & Bilingual Accessibility (WCAG 2.2 AA)

- **Corner Radii**: `12px` (`rounded-xl`) for inputs and inner tiles; `20px` (`1.25rem`, `.postcard`) for guide cards and modals; `9999px` (`rounded-full`) for pills and primary CTAs. Avoid blurred neon glow blobs.
- **Elevation**: Calm 2-layer neutral shadow (`0 2px 6px rgba(27,36,40,0.04), 0 14px 32px -24px rgba(27,36,40,0.18)`), lifting `-2px` on hover.
- **Accessibility & i18n Parity**:
  - `2px solid var(--color-teal-deep)` `:focus-visible` outline on all interactive elements.
  - Toggle `inert` on `<main>` / `<footer>` when mobile navigation or modal sheets open, and on hidden 3D postcard back-faces.
  - Single keyboard tab stop per `GuideCard` (`tabindex="-1" aria-hidden="true"` on duplicate image/footer anchors).
  - Localize all `aria-label` landmarks (`Primary` / `Glavna navigacija`, `Breadcrumb` / `Putanja stranice`, `Language switcher` / `Izbor jezika`) and 404 routes (`/` vs `/sr`) to match `<html lang="en|sr">`.
