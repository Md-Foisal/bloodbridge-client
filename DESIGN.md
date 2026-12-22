# Design guide

The look is called "dots": the region is drawn only from its places (one dot each), and the
whole product is about finding the nearest donor first. Calm paper background, deep green ink,
one blood red. English only. The brand name always comes from `SITE_NAME` in `src/lib/site.ts`.

## Colours (tokens in `src/app/globals.css`)

Use the Tailwind token classes, never raw hex or `zinc/gray/red-500` classes.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `background` | `#f1f4ee` | `#0e1816` | page |
| `card` / `popover` | `#ffffff` | `#15221f` / `#182724` | cards, forms, menus, footer |
| `foreground` | `#13221e` | `#e7ede8` | text, outline buttons, focus ring |
| `muted-foreground` | `#4a5953` | `#a0b0a9` | secondary text, labels |
| `muted` / `secondary` / `accent` | `#e6ebe3` / `#e3e9e1` | `#1a2925` / `#1f302c` / `#22352f` | quiet fills, hover |
| `primary` | `#b4121f` | `#f8625a` | the one red: main button, blood group, open request |
| `primary-foreground` | `#ffffff` | `#240806` | text on red |
| `border` | `#c8d1c9` | `#2b3c37` | hairlines, card borders |
| `input` | `#7c8a83` | `#5e736b` | form field borders (3:1 on the page) |
| `destructive` | `#a8121d` | `#ff8a7f` | delete, errors |
| `success` | `#1f6b4a` | `#7fd1a8` | done status, payment ok |
| `warn` | `#835400` | `#efc31d` | pending status, cancelled payment |
| `info` | `#2a559c` | `#8fb3f0` | in progress status |
| `dot`, `grid` | `#7e948b`, `#dce3dc` | `#587068`, `#1d2b27` | map dots and grid lines |
| `chart-1..5` | red, blue, ochre, grey green, pink | lighter set | charts, in this order |
| `group-o/a/b/ab` | blue, yellow, pink, white | same | small ABO swatches only, a design choice |

Every text pair above is at least 4.5:1 in both themes. Red is for one thing per view. Do not
use red text on a `muted` fill smaller than 14px.

## Type

One family: Anek Latin (`font-sans`, loaded in `src/app/layout.tsx`). The base size is 17px.
Numbers are tabular everywhere.

| Class | Use | Size |
| --- | --- | --- |
| `heading-display` | the single `h1` of a page | 36 to 62px, weight 600 |
| `heading-section` | every section `h2` | 26 to 34px, weight 600 |
| `heading-card` | card and step titles (`h3`) | 20px, weight 600 |
| `eyebrow` | small labels above a value or title | 13px, uppercase, muted |
| `text-lg text-muted-foreground` | lead paragraph under a heading | |
| default | body | 17px, `leading-relaxed` for paragraphs |

One `h1` per page, then `h2`, then `h3`. Do not skip levels and do not restyle headings per
section. Inner pages: `h1` can use `heading-section` when the page is a list or a form.

## Layout and spacing

- Page width: the `wrap` class (same as `mx-auto max-w-7xl px-4 sm:px-6`).
- Home sections: `<Section>` from `src/components/home/section.tsx` (`border-t`, `py-16 md:py-20`).
- Sections alternate `background` and `bg-card`. Separation is a hairline, not a shadow.
- Gaps: 12px inside a control group, 20px between cards, 40px between a heading and its content.
- Grids: cards in one grid are the same size. Use `h-full` on the card and `mt-auto` on its footer.
  1 column on phones, 2 from `md`, 3 or 4 from `lg`.
- Radius: fields and tiles `rounded-lg`, cards and dialogs `rounded-xl`, buttons and badges `rounded-full`.
- Shadows only on things that float (menus, dialogs, the chat panel).

## Components

- **Button** (`ui/button`): pill shape. `default` is red and is used once per view for the main
  action. `outline` (ink border, fills with ink on hover) for the second action. `ghost` for icon
  buttons and table rows. `destructive` for delete. Sizes: `lg` 48px for page level actions,
  default 40px in forms, `sm` 32px inside cards and tables. Same variants on every page.
- **Card** (`ui/card`): white, 1px border, 24px padding, no shadow. `CardFooter` has a quiet fill.
- **Fields** (`ui/input`, `textarea`, `select`): 40px tall, white fill, visible border, a `Label`
  above every field (`htmlFor`), error text below in `text-destructive text-sm`.
- **Badge**: pill, 24px. Request status (`shared/status-badge.tsx`) is a dot plus the word on a 12% tint:
  pending `warn`, in progress `info`, done `success`, canceled `muted`. Charts use the same four.
- **Request card**: `site/request-card.tsx`, one card for the home page and the requests page.
- **Inner page top**: `site/page-intro.tsx` (eyebrow, `h1` in `heading-section`, one line of text).
- **Dashboard**: stat cards use `dashboard/stat-card.tsx` (eyebrow label, 36px number, outlined icon).
  `dashboard/region-coverage.tsx` shows open requests on the dot map.
- **Blood group**: a red disc with white text (`size-14 rounded-full bg-primary text-primary-foreground font-bold`)
  on cards, or the small `BloodBadge` in tables. Write the minus as "−".
- **Table**: uppercase muted column heads, 12px cell padding, hairline rows.
- **Logo**: `Logo` / `LogoMark` from `components/layout/logo.tsx`. Never type the name by hand.
- **Theme toggle**: `components/layout/theme-toggle.tsx`, can be dropped into the dashboard sidebar.
- **Map**: `components/home/map`. `region.ts` is the adapter (points with id, name, lat, lon and a
  projection made from their bounds). `bangladesh.ts` is the data. `DotMap` is the big map,
  `MiniMap` the small one for cards and coverage views. `current.ts` names the one region the
  site shows. Place names appear only as data.

## Motion

Uses the `motion` package. Calm and short.

- Scroll reveal: `Reveal` from `components/home/reveal.tsx` (fade plus 14px rise, 0.45s, once).
- Stagger siblings by 0.06 to 0.08s. No springs that overshoot, no bounce, no parallax.
- Hover: colour changes in 150ms. Nothing moves more than 1px.
- The hero map is the one place with a longer moment: a soft ring grows from the picked place
  every 4s, and its three lines draw one after another (0.5s each) while the rows beside it
  come in at the same pace. With reduced motion there is no ring and no tour, lines just show.
- Anything animated from hidden gets the `reveal` class so it is visible with reduced motion,
  and every component checks `useReducedMotion()`.

## Copy

- Plain sentences, no slogans. Say what the thing does.
- Distances are straight-line: write "22 km away". Never give a travel time.
- No medical promises. Compatibility text is the general red cell rule and says the hospital cross-matches.
- Headlines never name a place. Places come from the data.

## Do and don't

Do: use tokens, keep one red action per view, give every icon button an `aria-label`, keep
focus rings visible, check both themes at 390, 768 and 1280.

Don't: gradient text, glow or blur blobs, emoji, stock photos, drop shadows on cards, a second
accent colour, centred body text longer than two lines, hard-coded brand name.
