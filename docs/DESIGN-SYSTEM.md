# DDL 2.0 — "Editorial Precision"

The design language of DINORT ONE. Version 1 was "a clean Tailwind app": white cards, Inter, grey text. It worked, and it looked like everything else. Version 2 makes decisions.

This document is the contract. If a screen disagrees with it, the screen is wrong.

---

## 1. The idea

DINORT sells **evidence**. The interface should therefore behave like a document, not a dashboard: typographic hierarchy carries the structure, colour is almost entirely semantic, and data is drawn rather than described.

Three rules follow from that:

1. **Type does the work.** Size, weight and spacing separate everything. We do not reach for a coloured box when a rule and a heading will do.
2. **Colour means something.** Brass is accent and verification. Jade is healthy/verified. Amber is caution. Crimson is failure. If a colour is decorative, it is wrong.
3. **Missing data is a state, not a zero.** Unmeasured axes print `—` or "no signal". Never `0`, never a grey bar pretending to be full.

---

## 2. Typography

Three self-hosted faces (148 KB total, no external requests):

| Role | Face | Why |
|---|---|---|
| Display | **Fraunces** (variable, 300–800) | A modern serif with an optical-size axis. It gives the product a voice that a grotesk cannot, and it survives being set very large. |
| Text | **Inter** (300–700) | Neutral, excellent at small sizes, standard in serious software. |
| Data | **JetBrains Mono** (400–600) | Labels, scores, IDs, provenance lines. Monospacing signals "this is a measurement". |

```css
body      { font-family: Inter; font-size: .9375rem; line-height: 1.625rem }
h1,h2,h3  { font-family: Fraunces; font-variation-settings: "SOFT" 0, "WONK" 0 }
.mono-label { font-family: JetBrains Mono; font-size: .6875rem; letter-spacing: .14em; text-transform: uppercase }
```

**Display sizes carry negative tracking.** `-0.035em` at 3rem+, easing to `-0.011em` at 1.25rem. Without it, Fraunces looks loose at hero scale.

**Never** use Fraunces below 1.06rem, and never for body copy. The optical-size axis is tuned for display.

The scale is in `tailwind.config.ts` (`text-2xs` … `text-8xl`). Do not use arbitrary values for type.

---

## 3. Colour

Semantic tokens, resolved through CSS variables so light and dark swap without a rebuild:

| Token | Light | Dark | Use |
|---|---|---|---|
| `canvas` | `250 251 253` | `8 12 19` | Page background |
| `surface` | `255 255 255` | `15 21 31` | Cards, panels |
| `raised` | `255 255 255` | `21 29 42` | Elevated panels |
| `line` | `226 232 241` | `32 43 60` | Hairlines, dividers |
| `line-strong` | `203 214 230` | `48 62 84` | Input borders |
| `body` | `41 61 91` | `190 202 219` | Body text |
| `muted` | `105 121 145` | `137 152 174` | Secondary text |
| `heading` | `11 19 32` | `240 244 250` | Headings |
| `brand` | `11 19 32` | `236 241 248` | Primary button, active state |
| `accent` | `177 136 65` | `197 161 99` | Brass — verification, focus |
| `focus` | `58 95 158` | `122 160 214` | Focus ring |

**Fixed ramps** (independent of theme, for data marks): `ink` 25→950, `brass` 50→700, `jade`, `amber`, `crimson`.

The neutrals are **tinted 8% toward the brand navy**, generated rather than hand-picked. That is why `canvas` is `250 251 253` and not `#FFFFFF`: pure white on a white card makes every border work too hard, and flat grey reads as unfinished.

### Dark mode

- Class-based (`darkMode: ["class"]`), set by an inline script **before paint** (`theme-script.tsx`) so there is no white flash.
- Dark is not "brightness inverted": canvas is `#080C13`, surface `#0F151F`, and text tops out at `#F0F4FA` (never pure white).
- **Never** put `text-brand-fg` on a fixed dark surface — `brand-fg` inverts with the theme. On `ink-900`/`ink-950`, use `text-white`.

---

## 4. Space, radius, depth

- Container: `.shell` = max `1320px`, padding `20/32/40px` at sm/lg.
- Radius: `xs 6 · sm 9 · md 12 · lg 16 · xl 22 · 2xl 28`.
- Shadows are **layered and low-contrast** (`xs` … `xl`). One hairline shadow (`shadow-hairline`) is the default for surfaces; anything that floats needs a reason.
- `--shadow-glow` is reserved for the focus ring, never for decoration.

---

## 5. Motion

One easing curve, everywhere: `cubic-bezier(0.22, 0.61, 0.36, 1)` (`ease-editorial`).

| Interaction | Duration | Property |
|---|---|---|
| Hover colour | 150 ms | colour |
| Card lift | 200 ms | translate + shadow |
| Bars / rings draw | 700–900 ms | width / dash-offset |
| Page enter | 400–500 ms | opacity + 14px translate |

**Buttons do not scale.** They settle 1 px and change shadow. Scaling type looks cheap at small sizes and fights optical alignment.

`prefers-reduced-motion` zeroes every animation and transition.

---

## 6. Components

### Button — `components/ui/button.tsx`
`primary · secondary · ghost · link · accent · danger` × `sm · md · lg · icon`. Has a real `loading` state.

### Card — `components/ui/card.tsx`
`tone: flat | raised | inset`, plus composable `CardHeader / CardBody / CardFooter / CardTitle / CardDescription`. `interactive` adds a 1 px lift — not a colour flash.

### Input / Textarea / Select / Field
`h-10`, `focus:ring-4 ring-focus/12`. `<Field>` wires label, hint and error to an id automatically.

### Badge
Dot + tint, not solid fill. A chip that shouts competes with the content; a dot reads as state.

### Data — `components/ui/data.tsx`
- **Meter** — a labelled bar; `value: null` renders **dashes**, not an empty track.
- **ScoreRing** — SVG arc with a gradient; `null` renders "no signal".
- **RadarChart** — six axes, 96 px label gutter (the first version clipped "Collaboration"), unmeasured axes drawn as dashed hollow points.
- **SparkBars** — history strip where zero weeks stay visible.
- **StatBlock** — eyebrow, display number, accent tick, caption.

### Brand — `components/brand/marks.tsx`
`DinortMark` is a **D** whose counter is a seven-rung ladder (the product loop). The brass rung is the fourth — Verify — the moment a claim becomes evidence. `Wordmark`, `StageRibbon`.

---

## 7. Page patterns

- **Hero**: display headline with one hand-drawn accent stroke, one paragraph at `max 46ch`, two actions, then a metrics strip on a hairline. No stock illustration.
- **Pillars**: numbered rows on `divide-y`, never a card grid. Cards say "these things are equal"; numbered rows say "these are the three things".
- **Auth**: a two-panel split — argument on ink, form on canvas.
- **Document pages (passport)**: masthead + stat strip + grouped sections. Reads like a printed artefact.
- **Empty states** always explain the next action. "No skills yet" is followed by the route to create one.

---

## 8. Accessibility

- Every interactive element has a visible focus ring (`:focus-visible`, 2 px + offset).
- Body text meets AA in both themes; `muted` is only used at ≥ 12 px.
- Meters/rings carry `role="meter"` and `aria-valuenow`, with the human label as `aria-label`.
- Radar charts expose a `<title>` per axis.
- `prefers-reduced-motion` respected globally.
- Skip link is styled, not just present.

---

## 9. What not to do

- No emoji in UI. No gradients as decoration. No colour without meaning.
- No `text-white` on a token surface, no `text-brand-fg` on an ink surface.
- No arbitrary type sizes — the scale exists.
- No card grids for three items that are ranked.
- No fake data in a component "to show the layout". If a state cannot be filled, design the empty state.

---

## 10. Files

```
tailwind.config.ts          tokens, scale, easing, animation
src/app/globals.css         @font-face, CSS variables, base, component classes
src/app/theme-script.tsx    pre-paint dark class
src/components/brand/       mark, wordmark, stage ribbon
src/components/ui/          button, card, input, badge, avatar, data
src/components/layout/      sidebar, topbar, appshell
public/fonts/               fraunces, inter, jetbrains-mono (woff2, latin)
```
