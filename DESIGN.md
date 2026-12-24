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
- **Request card**: `site/request-card.tsx`, one card for the home page and the requests page (round 17).
  - Red is for need: the blood-group circle, and on critical cards the edge and the tag's dot (round 17b).
  - A 3px left edge by urgency: critical `primary`, urgent `warn` at 70%, normal none. Only its colour changes, so a
    refresh that changes the urgency fades it across in 0.5s (instant with reduced motion).
  - Urgency is a calm outline tag in ink (critical: `foreground` border, red dot; urgent: `border`, muted dot).
  - The mini map is `site/mini-land.tsx`: the country in the hero's soft land (`--map-land-b` deepened toward
    `--map-rim`, rim stroke, a soft shadow), with the district as one red dot.
  - The whole card is one link: "View" (an outline pill) stretches over it with `after:inset-0`. Its name stays
    "View request for …". Hover lifts the card 2px with a soft shadow; keyboard focus rings the whole card. Reduced
    motion: no lift.
  - Time (`site/card-time.tsx`): "Today, 6:30 PM", "Tomorrow, 4:00 PM", else "in N days". A passed time is not shown.
  - `RequestCardSkeleton` has the same shape and is used while either list loads.
  - Home shows the three most pressing: most urgent first, then soonest. Empty: "No one is waiting right now".
  - Live: the list (shared with the nearest map) refreshes every 60s and on tab focus. A request that left fades
    out (0.35s), the rest slide into place, a new one rises in; the grid keeps its height. Reduced motion: it just
    swaps. The time label re-reads the clock with the page (`useNow`), so "Tomorrow" turns into "Today" by itself.
- **Inner page top**: `site/page-intro.tsx` (eyebrow, `h1` in `heading-section`, one line of text).
- **Dashboard**: stat cards use `dashboard/stat-card.tsx` (eyebrow label, 36px number, outlined icon).
  `dashboard/region-coverage.tsx` shows open requests on the dot map.
- **Blood group**: a red disc with white text (`size-14 rounded-full bg-primary text-primary-foreground font-bold`)
  on cards, or the small `BloodBadge` in tables. Write the minus as "−".
- **Table**: uppercase muted column heads, 12px cell padding, hairline rows. See "Logged-in screens" for the frame around it.
- **Logo**: `Logo` / `LogoMark` from `components/layout/logo.tsx`. Never type the name by hand.
- **Theme toggle**: `components/layout/theme-toggle.tsx`, can be dropped into the dashboard sidebar.
- **Map**: `components/home/map`. `region.ts` is the adapter (points with id, name, lat, lon and a
  projection made from their bounds). `bangladesh.ts` is the data. `HeroMap` is the big map,
  `MiniMap` the small one for cards and coverage views. `current.ts` names the one region the
  site shows. Place names appear only as data.

## Logged-in screens

One product from the dashboard to the funding page. The same six pieces everywhere.

- **Page header** (`dashboard/page-header.tsx`): `h1` in `heading-section`, one muted line, the page's main action on the
  right, a hairline under it (`mb-6 border-b pb-6`). The overview uses `dashboard/welcome.tsx` with the same spacing.
- **Panel** (`shared/panel.tsx`): the dashboard card. `rounded-xl border bg-card`, a 17px semibold title, an optional muted
  line and an optional action on the right, 24px padding. Titles inside cards are 17px; `heading-card` (20px) is for a section
  title that stands on the page.
- **Number rows** (the donor home row, the funding summary): several numbers share one frame and are
  split by hairlines (`gap-px` on a `bg-border` grid, `bg-card` cells). Eyebrow label at 12px, the number at 28 to 34px,
  one muted line. A single stat that needs an icon uses `dashboard/stat-card.tsx` (icon in a 36px `rounded-lg` outline box).
- **Table frame**: the toolbar, the table and the pagination live in one `rounded-xl border bg-card` frame.
  Toolbar: search (18rem), filters (11rem), then the count on the right (`342 requests`, the number in ink). Head row
  `bg-muted/40`, 11px uppercase heads, 20px side padding on the first and last cell, rows `hover:bg-muted/40`.
  Blood group in tables is `BloodBadge variant="quiet"` (red text, thin red outline), so a column of them does not shout.
  Urgency sits under the status while a request is open. Row actions are ghost icon buttons in muted ink; delete turns red
  only on hover. Pagination: `1–8 of 342` on the left, ghost numbers with the current page filled in ink.
- **Fields**: label above, 40px field, error below in `text-sm text-destructive`. Long forms are split into parts
  (`forms/request-form.tsx`): the part's title and one line on the left (13rem), its fields on the right, a hairline between
  parts, the submit button in a `bg-muted/40` footer with one line saying what happens next.
- **Read-only field** (`shared/field-look.ts`): a value the user can see but not change is still a real `<input>`, drawn as
  text: no border, no fill, no side padding, 17px medium, with a 12px eyebrow label. Used for the profile before Edit, the
  requester on a request and the donor in the confirm dialog. On Edit the border and fill come back in 200ms
  (`fieldTransition`, off with reduced motion). Never a grey disabled box.
- **States**: `shared/empty-state.tsx` and `shared/error-state.tsx` (dashed frame, 40px `rounded-lg` icon box, 17px title, one
  line, one action), `shared/table-skeleton.tsx` (head row plus two-line rows). Inside a table frame they lose their own border.

### Profile

`components/profile/*`, composed in `profile-view.tsx`. Top to bottom: the donor card with the account, the eligibility ring
(`primary` on a `muted` track, `success` when full), the reminder and the availability switch beside it; the number row; then
two columns from 816px of content width (container queries, because the sidebar takes its share): the details form and the
donation history on the left, profile strength, compatibility, badges and the district on the right.

- **Donor card**: `profile/donor-card.tsx`. Always the light palette. Exact layout in `design/round2/CARD.md`. The PNG is
  drawn by `lib/donor-card-png.ts` from the same data.
- **Earned and locked**: earned badges, done steps and matching blood groups are filled with ink (`bg-foreground
  text-background`). Locked or missing ones are an outline in muted ink with one line on how to get there. Red stays on the
  card, the ring and the main button.
- **Details form**: one hairline row per field, the label on the left. Edit on top, Save in a footer that only exists while
  editing, email always read-only with a small lock line.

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

### Profile header

The profile has no page title. It opens with the person, in `profile/profile-header.tsx`:

- Cover: 12.5rem tall (7.5rem on phones), top of the card, a hairline under it. With no photo it is the brand banner: a 10% green wash on the card colour, a fine dot grid, and the dot map turned so the user's district sits in the middle (red ringed dot, the five nearest places in soft red, three thin red lines). Flat colour only. With `coverImage` the photo covers it, centred.
- "Change cover" sits top right on a solid card-colour pill so it reads on any photo. "Remove cover" is an icon button beside it, only when there is a photo.
- Avatar: 8rem (6rem on phones), half over the cover edge, a 4px ring in the card colour, the blood group as a red badge on its lower right.
- Then the name as the page `h1`, one muted line (role, place, member since), the availability chip, and the stat line with the numbers in ink.
- Actions: "Edit profile" (outline) and "Download card" (primary), right of the avatar on wide screens, full width under the stats on phones. "Edit profile" opens the details form in edit mode and scrolls to it; the form keeps its own "Edit" and "Save".

## Home round 5

Order: hero with the quick search and the map, numbers, blood needed now with the feed, how a request moves, open requests,
the quiz, compatibility, stories, questions, contact. Sections still alternate page and card colour; questions and contact
share the page colour because one leads into the other.

- **Wiring**: `home/live-sections.tsx` is the only file that calls the data hooks (`use-home-data`, `use-quick-search`,
  `use-donate-quiz`). `NeedBand`, `ActivityFeed`, `QuizCard` and `QuickSearch` take plain props. The quiz, stories and
  questions are loaded with `next/dynamic` from there: the html comes with the page, the script in its own file.
- **Quick search** (`quick-search.tsx`): a card under the two hero buttons, the same `BloodGroupSelect` and
  `LocationSelect` as the forms, 12px eyebrow labels, an outline Search button. Red stays on "Join as a donor".
- **Numbers** (`count-up.tsx`): count up once in 1.1s when first seen. The server, screen readers and reduced motion get
  the final number.
- **Map**: a place with an open request breathes one thin red ring (`need-ring` in `globals.css`, 2.8s, starts at 55%
  opacity, css only). The ring around the picked place glides to the next one in 0.5s, the old lines fade while the new ones
  draw (0.6s each). Pointing at a dot, or tapping it, shows one small note: name, open requests, and donors only when the
  page has that number. The note is for pointers; the select and the panel under the map say the same for keyboards and
  screen readers. The tour (6s a stop) waits while the pointer or focus is on the map, while the tab is hidden and while the
  map is off screen. "Stop moving the map" turns into "Move the map again". No new colours and no new labels.
- **Need tile** (`need-band.tsx`): eight equal tiles, 2 columns on phones, 4 from `sm`. The group at 28px, the level as a
  word plus one to three bars. Critical is the only red one (border, word, bars); high and normal are ink. Each tile is a
  link to the requests of that group.
- **Feed** (`activity-feed.tsx`): hairline rows, a red dot for a new request and an ink ring for a donor, the time on the
  right in muted ink. Never a name.
- **Quiz** (`donate/quiz-panel.tsx` since round 18): one question at a time on a page-colour panel, two equal outline buttons, progress dots (done
  in ink, current a short red bar). Focus moves to the next question or the result. The result gets the one red button only
  when the answer is yes.
- **Stories** (`stories.tsx`, replaced in round 19, see below): one story at a time on a scroll-snap track, so a swipe works without a library. Arrows, dots
  and the arrow keys; it never moves by itself. Portraits are placeholders.
- **Questions** (`faq.tsx`): the radix accordion, hairline rows, a plus in a 32px ring that fills with ink and turns when open.

## Hero round 6

- **One place for the search and the map**: the hero sits in `HeroDistrictProvider`. The district in the search is the
  place the map shows. A dot picked on the map fills the search; a district picked in the search moves the map and ends
  the tour. There is no second "Nearest to" select. The panel with the three nearest places is attached to the map
  (over its lower left corner from `xl`, under it on smaller screens).
- **Search bar** (`quick-search.tsx`): one row in one frame, blood group, district, then an ink "Find donors" button
  (a search icon with a hidden label on phones). The fields are drawn as text; the cell shows the focus ring.
- **Live line and faces** (`hero-live.tsx`, fed from `live-sections.tsx`): an eyebrow line above the headline with a red
  dot ("3 critical requests now · last donation 2h ago") and, under the search, up to five round photos with
  "43 donors registered". A part with no data is left out. Both keep their height while loading.
- **Third link**: "Need blood now?" is a small red text link after the two buttons.
- **Headline underline** (`hero-underline` in `globals.css`): a 3px red line draws once under the last words, 0.9s.
  With reduced motion it is simply there.
- **Map** (`map/hero-map.tsx`): the real outline as one raised paper shape ("soft land"): two soft shadows, faint
  district borders and rivers, a small dot per district, a red glow on open requests, eight quiet city names, no degree
  grid or km rings. It leans up to 3.5 degrees toward a mouse pointer. In the dark theme it is a night map: deep land,
  warm cream district lights, coral glows. Map colours are the `--map-*` tokens; line timings and `useHydrated` live in
  `map/motion.ts`.
- **Drop journey**: after the first line is drawn, one small red drop travels from the nearest place to the picked one
  in 2s and leaves a soft flash. Once per pick or tour stop. With reduced motion there is no drop, only the lines.
- **Credit**: the map shows "Boundaries: BBS, OCHA ROAP via geoBoundaries (CC BY 3.0 IGO)" under the map.
  Data sources are in the README under "Map data". `map/bd-geo.ts` is generated; do not edit it by hand.

## Map round 7

Everything from round 6 stays. The map takes plain props; `map/use-map-data.ts` is the one file that feeds it from the
hooks in `@/hooks/use-map-data`, and `hero-group.tsx` shares the search's blood group with the map.

- **District shapes** (`map/bd-districts.ts`, generated by `design/r8-data/scripts/build-districts.mjs`, loaded through
  `map/shapes.ts` once the page is idle): 64 closed paths and the eight divisions with their boxes. Neighbours share
  the same border points, so fills never gap or overlap. First paint still uses only `LAND` and `BORDERS`.
- **District lift**: under a mouse the district fills faint red and rises 2.6 units with a soft shadow
  (`--map-shadow-lift`); the note shows as before. A click or tap picks it. Under a finger there is only a flat press
  state. The picked district keeps a very faint red shape. No new tab stops: the search select is the keyboard path.
- **Colour by blood group**: with a group in the search, districts fill with `--map-cover` (green) in five strengths,
  `COVER_STEPS`, few to many; no donors = plain land. The legend gains "O- donors: few (5 swatches) many". "Any group"
  turns it off. On the green the quiet dots use a darker ink.
- **Opening** (`useOpening` in `map/motion.ts`): once per tab session, about 1.5s. The outline draws, the land fades up
  8 units with its shadow, the dots come on, then the red glows one by one; lines and the drop wait 1.2s. The server
  html is the finished map. Skipped with reduced motion and on later visits in the session.
- **New request ripple**: each entry in `ripples` plays two soft red rings from that district, 1.8s, once. With reduced
  motion one still ring shows for 1.8s.
- **Division zoom**: double click, or pinch out with two fingers, moves the drawing box to that district's division in
  0.7s; "Whole country" (top right), pinching in, double clicking the same division or picking a district elsewhere
  goes back. Dots, names and line widths are scaled by `--inv` so they grow only a little. The tour and the tilt wait
  while zoomed. The map sets `touch-action: pan-y`, so the page still scrolls over it.
- **Night lights**: in the dark theme the quiet dots sit in six groups that drift between 100% and 70% opacity over
  4 to 7 seconds, CSS only, paused off screen, off with reduced motion.
- **Request card**: the note of a district with open requests lists the first two as group, hospital and time left,
  then "+N more". Public facts only. On touch it is part of the tap note, which then stays 5s.
- **Dev fixture**: outside production builds, `window.__mapFixture = { coverage: { "47": 120 }, ripple: "15" }` followed
  by `window.dispatchEvent(new Event("mapfixture"))` feeds the map for screenshots.


## Stats band round 11

Three quiet additions. Nothing new is as loud as the four numbers, and each is one line or one small button.

- **Data**: all of it is printed as `useStatsBand()` gives it (`shortage`, `shortageHint`, `milestone`, `share`, and
  `celebrate` beside the view). A part that is `null` is not drawn: without `shortage` the Donors step keeps
  "Across all 8 blood groups" and the popover keeps the eight mini bars.
- **Short groups**: said once on the page, in "Blood needed now". Since round 16 the band does not print
  `shortageHint`; the sentence under Donors stays "Across all 8 blood groups", and the popover still marks short groups.
- **Donors popover**: one row per group: the name, two 4px bars on one scale (donors ready in ink, open requests in
  grey), "58 · 3" and, for a short group only, the hook's `badge` ("Short") in red ink. Covered rows have no red at
  all. A legend line names the two bars; screen readers get "O−: 5 open · 3 donors ready, short".
- **Next milestone**: the last row of the Donors and Donations steps: `milestone.label` as a 13px muted footnote, no
  bar (round 16: two bars on four columns read as an uneven row). "· 19 to go" never breaks apart on phones.
- **Rows that line up**: each step is a subgrid of four rows shared by the whole line (rail, numbers, sentence,
  milestone), so every kind of line sits level across the band however the words wrap, on phones too.
- **Milestone reached**: when `celebrate.milestone` arrives and the band has been on screen, the label
  becomes `celebrate.milestone.text` in `success` green, and one soft green ring opens around the number and fades
  (`.band-cheer`, 1.2s, after the count-up). After 7.2s `celebrate.dismiss()` is called and the line goes back to the
  next milestone. Once per browser is the hook's job (`band:milestones`); the band keeps no record. Reduced motion: no
  ring; the line is simply there for the same time. It is also said once through a polite
  status region. No confetti.
- **Share impact** (`stats/share-impact.tsx`): a text button with the share icon at the end of the header (13px, muted,
  `accent` on hover). On phones it shares the second row with the time switch. It asks for `stats/impact-card.ts` only
  on hover, focus or click, so the first load carries none of it. Phones that can share files open the share sheet
  with the picture, `shareText` and `url`; everything else downloads `share.fileName`. The button reads "Card saved"
  or "Shared" with a tick for 2.6s, and a status region says the same.
- **The card** (`stats/impact-card.ts`): 1200x630, drawn on a canvas after `document.fonts.ready` in the page's own
  Anek Latin. Always light: sage paper (`#f1f4ee`), a white sheet with a 28px corner and hairline rules, ink text.
  Top: the mark and name, `asOf` on the right. Then the band's title "From donor to district" at 58px, the four
  numbers at 84px with eyebrow labels and hairlines between them ("/64" quieter), and a foot with `host` on the left
  and the six-month line with `lineLabel` on the right. The only red is the dot of the mark.
- **Dev fixture**: `window.__bandCelebrate = { key, reached, text }` next to `__bandFixture` plays a milestone.

## Stats band round 10

The same band, now alive and clickable. Calm first: the one red is still the "open right now" dot.

- **Data**: `stats/use-band-data.ts` passes on `useStatsBand()` whole: the view, `range` / `ranges` / `setRange` and
  `goToStep`. Every sentence (`growth`, `compare.text`, `points[].text`, `change.text`, `target.label`) is printed as
  the hook gives it (`compare` only when its `direction` is `up`: the band never shows a decline), and every number goes through `formatCount` from `@/lib/band`. A part the hook leaves `null` or
  empty is simply not drawn.
- **Live change** (`stats/live-number.tsx`): the number counts up once on first sight. When a refresh brings
  `change`, only the digits that differ slide to the new value (0.7s, 60ms apart from the right; up for more, down for
  less) and `change.text` floats up 12px beside it and fades in 1.2s: `success` green for more, muted ink for less,
  never red. It plays once per `view.changeKey`. Reduced motion: the number just swaps. Band numbers are
  `tabular-nums`, so nothing shifts while they roll.
- **Comparison**: under the "+N" line, 13px. `tone: "positive"` is `success` green and medium weight, everything else
  (down, flat, none) is muted grey. A dip is not an alarm.
- **Sparkline values** (`stats/sparkline.tsx`): resting the mouse on the line, a tap, or the arrow keys while it has
  the focus show one point: a hairline, a ringed dot and a small inverted tooltip (`foreground` on `background`, so it
  works in both themes) that is pulled back inside the window. It is a focusable `group` with a spoken summary; Left /
  Right / Home / End move, Esc or leaving puts it away, and the point is announced through a polite live region.
- **Time switch** (`stats/range-switch.tsx`): "7 days · 6 months · All time" as a radio group in the header, left of
  "Updated just now"; on phones it takes its own row. One tab stop, arrow keys move and choose, the ink thumb slides.
  It changes the sparklines and the "+N" line only: the old line fades out in 0.25s while the new one draws, and the
  words fade in. Totals stay all time.
- **Click-through**: each step is one link laid over it (`target.href`, named by `target.label`, `goToStep` on
  click). Hover tints the step with `accent` at 60%, darkens its rail icon and nudges the small arrow after the unit
  word (right for a page, down for the section below, up for the map). The name with its chevron is the breakdown
  button and sits above the link with the sparkline, each its own tab stop: link, breakdown, sparkline. The popover
  opens above the name so the number stays in view. Anchors: `id="how-it-works"` on "How a request moves" and
  `id="map"` with `tabIndex={-1}` on the hero map's `role="img"`; its frame gets an outline when a keyboard sent the
  focus there.
- **Travelling dot** (`globals.css`, `.band-track` / `.band-turn`): one 3px `success` dot crosses the three
  connectors in turn inside a 12.6s cycle, donors to districts. On phones it follows the turn at the end of the first
  row (an `offset-path` on the same curve that is drawn). It runs only while the band is on screen
  (`data-live` from an IntersectionObserver) and is not drawn with reduced motion.
- **Dev fixture**: `window.__bandFixture` may now also be one view per range, `{ "7d": view, "6m": view, all: view }`,
  so the switch can be shot. To see a live change, set a fixture with a new `value`, a `change` and a new `changeKey`,
  then dispatch `bandfixture`.

## Map round 8

Everything from round 7 stays, except where red is used.

- **Red means need**: red on the map says "blood is needed here right now" and nothing else. Red: request glows and
  their dots, the centre dot of a district with an open request, the need ring, the new request ripple, the drop of
  blood itself, and "N open requests" in the note and the panel. The district lift, the picked district's shape, the
  nearest lines and the line to the drop's start are ink (`foreground`, light in the dark theme). The picked
  district's ring, slow pulse, local pulse and the flash where the drop lands are red only when that district has an
  open request, ink otherwise.
- **Upazila glows** (`map/bd-upazilas.ts`, generated by `design/r8-data/scripts/build-upazilas.mjs`, 497 points, about
  4 KB gzipped, in the same lazy file as the district shapes through `map/bd-shapes.ts`): one glow for each open
  request, at the centroid of its upazila, with a 1.9 unit red dot. No upazila on the pin: the district centre.
  Requests that share an upazila sit up to 4 units apart, always the same way. Radius by need: critical 16, urgent 14,
  normal 12 (round 7 was 24 for each district). Only critical and urgent requests keep the slow need ring.
- **Glide**: until the points arrive a glow sits on its district centre, then moves to its place in 0.9s. With reduced
  motion a glow with an upazila waits for the points and shows in place, with no travel.
- **Coming and going**: a request that is gone at the next 60s refresh fades out in 0.6s, a new one fades in; both are
  instant with reduced motion. The map draws exactly the pins the hook gives.
- **Glow card**: hover or tap a glow for "Savar, Dhaka · open request" and that request (group, hospital, time left),
  plus any others within 7 units, three at most and then "+N more". The district note is unchanged.
- **Ripple**: starts from the upazila when the event names one, else from the district centre.
- **Drop from real donors**: `useDropOrigin` (hooks) gives the nearest district with a donor of the group in the search,
  else of the first open request's group there, else of any group. The drop travels from that district. When it is
  not one of the three nearest it also gets a dotted ink line and a ring. Donors in the picked district itself: no
  journey, two short soft rings there (1.1s). No district has one: no drop. While it loads the drop waits.
- **Panel line**: under the district name, the hook's label: "Nearest O- donors: Feni, 54 km", "O- donors in Dhaka" or
  "No AB- donors yet". On phones two lines are kept free for it so the page does not move during the tour.
- **Dev fixture** also takes `pins: [{ id, districtId, upazilaId, upazila, bloodGroup, hospitalName, when, urgency }]`
  and `rippleUpazila`; fixture coverage also feeds the drop.

## Stats band round 9

The band under the hero (`home/stats/`, mounted by `home/stats-strip.tsx`). It reads as one flow, so a low donation
count next to a high request count never looks like failure.

- **Flow**: Donors, Requests, Donations, Reach, in an ordered list. Each step has a 36px outlined ink icon on a rail; a
  hairline with a small chevron runs to the next icon. On phones it is a 2x2 grid and the arrow after Requests turns
  down (`CornerDownLeft`) to the next row. Eyebrow "From donor to district" on the left, the hook's "Updated just now"
  on the right, printed as given.
- **Step**: eyebrow name, the number (`text-4xl`, counts up once through `count-up.tsx`), a quiet unit word, then a
  28px line for the trend and one sentence. All four are built by the same `Step`, so they are the same size. Reach
  prints "63/64" with the "/64" in a quieter weight and a 96px green bar in the trend line.
- **Sparkline** (`stats/sparkline.tsx`): 96x28, six points, ink, 1.5px line, a 7% area and an end dot; no axes. It draws
  in once in 0.9s when on screen and is simply there with reduced motion. `spark: []` draws nothing and `growth: null`
  prints nothing.
- **The one red**: the dot before "30 open right now". It goes grey when nothing is open. Nothing else in the band is red.
- **Coverage map** (`stats/coverage-map.tsx`): 50x64px beside the reach number, from the hero map's own lazy shapes
  file (`map/shapes.ts`, asked for when the page is idle, one download for both). A district with a donor is
  `--map-cover` green, one without is a hollow ink outline drawn on top. Until the shapes arrive, and when the covered
  list is not known, it is the plain `LAND` in `muted` at the same size, so nothing moves.
- **Breakdowns** (`stats/band-popover.tsx`, the shadcn popover): the name, number and unit of each step are one button.
  A mouse resting on it opens the popover and a click keeps it; a tap or Enter / Space toggles it; Esc or a click
  outside closes it and the focus returns to the button. Donors: eight ink mini bars by blood group. Requests: a
  stacked bar and four rows in the status colours (`warn`, `info`, `success`, muted). Donations: the hook's
  "4 this month · 17 all time". Reach: a larger map, its legend and "Missing: ..." (every name when more than two).
- **Data** (`stats/use-band-data.ts`): the only file that meets the hooks. It passes on `useStatsBand().view` from
  `@/hooks/use-home-data`. If that endpoint cannot be read it asks the older `/stats/public` once and the band shows
  the four totals only: no trends, sentences, popovers or district colours, never a made-up number. With nothing at
  all each number is a dash.
- **Dev fixture**: outside production builds, `window.__bandFixture = <a whole view>` (set before load, or followed by
  `window.dispatchEvent(new Event("bandfixture"))`) feeds the band for screenshots.

## Site round 12 · public pages

`/donation-requests` (`site/pending-requests.tsx`, fed only by `useRequestsPage`) and `/search` (`site/donor-search.tsx`).

- **Requests header** (`site/requests-header.tsx`): eyebrow, `h1`, one line, then the live strip "30 open · 4 critical · 14 urgent"
  (ink, red and amber dots; critical and urgent are toggle buttons for the urgency filter) and the small open-districts map
  (`site/open-districts-map.tsx`, 84px wide on phones, 116px from `md`). It uses the hero map's lazy district shapes: a district
  with an open request is `primary`, the rest is `muted` land. Red means need, as on every map. The map is decoration with a caption.
- **Filters**: `site/chip.tsx` is the one chip (36px pill, `aria-pressed`, the chosen one filled with ink). Blood group and urgency
  are chip rows, district and sort are pill selects. Under a hairline: the count, the active filters as removable chips, "Clear all".
  Everything lives in the address (`bloodGroup`, `districtId`, `urgency`, `sort`, `page`) and is filtered by the server.
- **Urgency**: on the request card it is a thin left edge plus the word in a calm ink tag (round 17b). With "Most urgent" the critical ones get their own lane ("Critical · Needed first") above "Other open requests".
- **Empty states**: dashed frame, 40px icon box, `heading-card` title, one or two lines, nearby districts as chips with the
  straight-line km, then one red `lg` action ("Post a request", "Request blood instead") and "Clear filters" as outline.
- **Search**: "Quick pick" group chips fill the form's group and search at once. "Use my location" fills the nearest district and searches; the line
  beside it says the location is not stored or sent, and carries the denial text. After a search: one "What happens next" line
  (no contact details in the search, post a request, the donor's name and email reach you) and "Also try" chips for the three
  nearest districts.

## Site round 12 · dashboard

- **Tables on phones.** Below `md` every dashboard table is a list of cards (`dashboard/row-cards.tsx`):
  title, blood group and the "⋯" menu on the first line, then the status chip (plus urgency or role),
  then one quiet line for date and place. From `md` up the table is unchanged. Both are in the page and
  CSS picks one (`md:hidden` / `hidden md:block`), so nothing jumps after hydration. The card's words and
  actions come from `lib/row-cards.ts`; the table runs its own handler for each action key.
- **The "⋯" menu** (`dashboard/row-menu.tsx`): a 40px ghost button named "Actions for <title>". Status
  choices sit in the menu itself under a small label (no sub menu on a phone), links next, anything that
  destroys last under a hairline, in `destructive` ink. A row with no action keeps the button, switched off.
- **Loading.** Static words never wait: the greeting, card titles, labels and hints are drawn at once and
  only the number or chart is a skeleton (`dashboard/skeletons.tsx`: card rows, bars on an axis, a ring,
  an inline number). A skeleton has the shape of what replaces it. The overview shows the last numbers
  seen in this browser first (`hooks/use-dashboard.ts`).
- **Volunteer overview** (`dashboard/volunteer-overview.tsx`): two equal tiles, "Needs a volunteer today"
  (red hairline only while the number is above zero) and "Requests I've handled", beside one "Pending
  queue" (today's requests first, no request twice). Each row has one outline button for the next step
  and a "⋯" for the rest. The platform numbers follow, the same as for an admin.
- **Admin charts.** Cards in one row end on one line: the chart takes the height that is left. Bars are
  quiet ink (`foreground` at 50% on `card`); the one red bar is the peak, and the strip under the chart
  says it in words ("Peak day: 18 Dec, 4 requests · 2.2 a day on average"). Red stays one thing per card.
- **Lowest group.** The donors by group card ends with the lowest group. Its tile gets an ink border.
  Red ink, a red tile and the warning icon only when the group is really short (`lowest.warn`); otherwise
  the line is neutral and says why it is not short.

## Blood needed now round 13

Round 14 below replaces the card, the action and the layout breakpoint described here; the rest still holds.

One rule, shared with the stats band: a group's level comes from open requests against donors ready to give today.
The section lives in `src/components/home/need/` and prints what the hooks hand over, nothing else.

- **Data**: `need/use-need-data.ts` is the only file that meets the hooks (`useNeedNow()` and `useActivity()`). While
  `view` is `null` (a server without ready counts) no card is drawn: the dashed "not loading right now" panel stands in
  and the feed carries on. The old Critical / High / Normal levels are gone and never come back as a fallback.
- **Layout**: from `lg` the eight cards take two thirds (4 x 2) and "Just now" one third at exactly the cards' height;
  the feed is laid over its cell, so the cards set the height and the list scrolls inside. One quiet line runs under
  both. Phones: cards in two columns, the line, then the feed at its natural height.
- **Card** (`need/need-grid.tsx`): all eight are one size (`auto-rows-fr`). Top row: the group at 28px bold and the
  level chip (24px pill, 12px semibold, 1px border). Then `text` ("8 open · 17 ready") at 15px; it breaks only at its
  dot, and the trend arrow stays with the last part. The action sits on the bottom edge.
- **Levels**: Short is `primary` red ink in the chip plus a 3px red edge inside the card's left side (inset 16px, so the
  corners stay round). Tight is `warn` amber ink. Covered is muted grey. The word is always there, so the level never
  leans on colour. Red here means blood is needed, as in the band; no red fills.
- **Trend**: a 16px arrow after the counts (up-right, down-right, a dash for no change), `trend.text` as its tooltip and
  for screen readers ("+2 since yesterday"). Grey; red only when `trend.alert` (a short group that got busier).
- **Who can give** (`need/compat-card.tsx`): the top of each card is a real button and the card is the panel's anchor.
  A mouse resting on the card opens it and a click keeps it; a tap or Enter / Space toggles it; arriving with the
  keyboard shows it and tabbing on closes it; Esc or a click outside closes it. Same popover look as the band
  (`w-72`, `rounded-xl`, 16px padding, above the card): "Who can give to B−", the donor groups as 28px outline chips
  (the group itself in an ink border), "2 ready today", `receiveText`, and the general-rule note under a hairline. The
  panel holds nothing to press, so focus never moves into it; the button's name already carries `receiveText`.
- **Donor line**: `givesText` ("O− can give to everyone") once, muted, at the right end of the line under the grid,
  and again inside the O− panel.
- **Action**: `action.kind === "help"` (Short and Tight) is the `outline` button, size `sm`: "I'm B−, I can help".
  Never the red button: eight cards must not shout. `"see"` (Covered) is a muted underlined text link, "See requests".
  The hrefs come from the hook, which knows about login.
- **Line under the grid**: `view.summary.text`, drawn like the band's own sentence: red ink with a 6px dot when a group
  is short, muted grey when all are covered.
- **Feed** (`need/need-feed.tsx`): a red dot is a new request, an ink ring a donor stepping in. Only items with
  `isNew` slide in: height and opacity from the top, 0.42s, while the oldest line closes the same way, so the list
  keeps its length. Reduced motion: the new line is simply there. While there is more below, the last 44px fade out
  (`.need-feed[data-more]`, the one rule in the "round 13 · need" block of `globals.css`); a list that scrolls is
  focusable and named "Recent activity". It ends with "See all requests" under a hairline.
- **Dev fixture**: `window.__needFixture = { view, feed, seeAllHref }` in the hooks' own shapes, then
  `window.dispatchEvent(new Event("needfixture"))`. Read only when `NODE_ENV` is not production.

## Blood needed now round 14

Fewer pieces, each one needed. Fixes three live faults: the help button stuck out of the card at 640 to 700px, the
counts wrapped onto two lines, and the feed's last line was cut at 1024 to 1100px.

- **Layout**: the card grid is 2 columns below `md` and 4 from `md`. The cards-and-feed split (`2fr 1fr`) starts at
  `xl`, not `lg`: at 1024 a split leaves each card 150px wide with 118px inside, too little for two numbers and an
  arrow, and it wraps every feed line. Measured card widths: 157 (360), 172 (390), 288 (640), 318 (700), 170 (768),
  203 (900), 234 (1024), 243 (1060), 192 (1280), 205 (1440). Below `xl` the feed sits under the line at its own height.
- **Card**: group and level pill, then two stats on one line, "8 Open" and "17 Ready" (number 16px bold with tabular
  figures, label 12px muted, `whitespace-nowrap`), then one 4px rounded bar in two parts, then the action. The old
  "8 open · 17 ready" sentence and the fixed minimum height are gone. Padding is 12px wherever a card can be under
  170px wide (below `sm`, and `md` up to `lg`), 16px elsewhere.
- **Bar**: `flex` shares of `open` and `ready`, 2px apart. Need is `primary`; ready is `success` at 45%, muted on
  purpose. A part with zero is not drawn. It repeats the two numbers, so it is `aria-hidden`.
- **Trend**: the 14px arrow sits right after "Open". Grey; red only when `trend.alert`. It needs 140px inside the
  card (`@[140px]`, the card is a container); on a narrower card (360px phones) it is not drawn, so two two-digit
  numbers always keep one line. Its text stays for screen readers either way.
- **Level tint**: Short is a 5% `primary` wash over `card` with a `primary/25` border and a pill in red ink on
  `primary/10` (no fill in dark mode, where the fill would drop the word under AA). Tight is a 6% `warn` wash with a `warn/30` border and the amber outline pill. Covered is the plain
  card. The red left bar is gone. The word is always in the pill, so the level never leans on colour.
- **Action**: one full-width 36px button on the bottom edge of every card, the same size in all eight. Short: the
  filled `primary` button "I can help"; Tight: the same button as an ink outline on its amber tint. Both carry
  `aria-label` = `action.label` ("I'm B−, I can help") and the same href. Solid red is kept for Short only, so the
  red cards on the page are exactly the groups the summary line names. Covered: a quiet outline
  button in muted ink, "See requests". Hrefs are the hook's, unchanged.
- **Feed**: from `xl` it is laid over its cell at exactly the grid's height; the list scrolls inside, fades over its
  last 44px while there is more below, and "See all requests" stays pinned under a hairline.


## How a request moves round 15

One made-up request walks the three statuses while the line under it fills. The section lives in
`src/components/home/flow/`; `request-steps.tsx` is only the section box (`id="how-it-works"`, `tabIndex={-1}`, so the
band's Donations step can land and focus there).

- **Data**: `flow/use-flow-data.ts` is the only file that meets `useFlow()`. The role lines (`lines[step][viewer]`),
  `cancel.line` and the timings are printed verbatim: they are checked against the server rules, so they are never
  reworded here. A timing that is `null` draws nothing, and the section reads fully without any. The step titles and the
  example request (`FLOW_STEPS`, `FLOW_SAMPLE`) are constants in the same file.
- **One red**: the progress line and its dots. Passed steps have a red ring, the current one a red dot, later ones a
  grey ring. Everything else is ink or grey, the example card's blood group and status chip included.
- **Example card** (`flow/sample-card.tsx`): `bg-background` on the section's `bg-card`, labelled "Example". Status chip
  top right: Pending is a grey outline, In progress an ink outline, Done an ink fill with a check. Below a hairline:
  a dashed ring and "Waiting for a donor", then a plain grey person and "Donor confirmed", then "Blood given". Never a
  face or a name. The card's moving part is `aria-hidden`; one sr-only sentence says what it shows.
- **Layout**: from `lg` the card (20rem, 22rem from `xl`) sits left, `sticky top-24`, and the steps right. Below `lg`
  the card is above the steps (max 28rem). Steps are three columns from `md` (4-row subgrid, so status, title, line and
  timing line up) and one column on phones with the line down the left. Measured section height: 710px at 1280 (734 with
  Donor chosen), 687px at 1440, 755px at 1024.
- **Motion, lg and up**: `useScroll` on the content box, offsets `start 430px` to `start -50px`. The status changes at
  thirds of that range: Pending until the whole section is on screen (also where the band's link lands), then In
  progress and Done within the next 320px of scroll. Nothing is pinned and the page is never held.
- **Motion, below lg**: the card advances every 2.5s while 30% of the block is in view, and loops. A tap on the card
  or the 36px pause / play button (bottom right, `aria-label` "Pause the example" / "Play the example") stops it.
- **Reduced motion**: the card lists all three statuses at once, the whole line is drawn, and neither the timer nor
  the scroll link runs. No pause button, because nothing moves.
- **Line**: 2px, `border` grey with a `primary` fill that scales in over 0.5s (x from `md`, y on phones). Chip and
  state text crossfade in 0.22s with a 4px rise.
- **Seen by**: the band's `RangeSwitch` (radiogroup, arrows / Home / End move and choose), "Family · Donor · Everyone",
  default from the hook. The line under each title swaps with a 0.14s fade. No live region: the radio's own state is
  announced, and three lines changing at once would only be noise.
- **Canceled**: a 1px dashed grey line (`muted-foreground/45`) leaves the steps in `cancel.from`. From `md` it is one
  short drop in the gap between steps 1 and 2, down to a small grey ring, and the branch reads as a 13px footnote under
  the steps: "Canceled." in semibold ink, `cancel.line` and the canceled share. It wraps nothing, so it never frames a
  step. On phones it runs down the left of the main line, past Done, to the same ring. Grey only.
- **Timing**: 13px medium ink with a 12px grey clock, under the role line.
- **Dev fixture**: `window.__flowFixture = { timing: {...} }` (any part of what `useFlow()` returns), then
  `window.dispatchEvent(new Event("flowfixture"))`. Read only when `NODE_ENV` is not production. No rule was needed in
  `globals.css` for this round.

## Can I donate round 18

"Can I donate?" and "Who can receive your blood" are one section now (`home/donate/`). The quiz part of the older note
above still holds; the separate compatibility section is gone.

- **Left**: the section heading, then three facts with 36px outlined icons (about 10 minutes, up to 3 people, 90 days
  apart). Phones show each as one short line with a 28px icon; from `sm` three columns, from `lg` a column.
- **Right**: one page-colour card, `min-h` 36.5rem from `sm` so switching tabs does not move the page. At the top a pill
  tab switch (radix Tabs, arrow keys) "Can I donate?" | "Who can I give to?". The note under a line changes with the tab
  (the blood bank decides / the hospital cross-matches).
- **Quiz** (`quiz-panel.tsx`): Back, a 0.2s slide between steps (fade only with reduced motion), Y and N answer while
  the focus is in the quiz (shown as small key hints from `sm`), Start again on the result.
  - Can donate: pick your group from 8 chips; a small 4x2 grid shows who it can give to, and "Join as a donor" goes to
    `/register?bloodGroup=O%2B` (plain `/register` before a pick).
  - Not today: the reasons, the retry line with an ink rule (no red), and "Who can I give to?", which opens the other tab.
- **Who can I give to?**: the sentence, the 8 tiles (`compat.tsx`, `CompatGrid`, also used small in the result) and the
  colour key.
- Sections still alternate page and card colour: Stories moved to the page colour and FAQ to the card colour.

## Stories round 19

"How it plays out" is one card with named tabs instead of a track with dots and arrows.

- **Tabs**: Donor · Family · Volunteer at the top of the card over a hairline (tablist; arrows, Home, End). The open tab
  is ink with a 2px line under it; the others are muted.
- **Slow auto-advance**: the line under the open tab fills over 8s (`@keyframes story-fill`), then the next story
  opens. It pauses under a mouse pointer, with keyboard focus inside the card and while the browser tab is hidden. A tab,
  arrow, key or swipe holds it for 15s with the line still and full; each new one starts the 15s again, then it fills
  and moves on by itself (round 21b). Reduced motion (read straight from the browser): no advance.
- **Story**: photo, quote, name and detail, then one outline button that fits it: Become a donor (/register), Post a
  request (/dashboard/create-donation-request), See open requests (/donation-requests). No red.
- **In the app**: the story as three steps with the quiet line and dots of "How a request moves", in ink. The last step
  is a filled ink dot and bold. From `lg` it fills the right column beside a hairline; below that it sits under the
  quote over a hairline. The steps rise in one after another (0.1s + 0.18s each) when a story opens.
- **Equal height**: all three stories share one grid cell, the closed ones invisible and inert, so switching never moves
  the page. A swipe of 50px on phones changes the story. The honesty note stays under the card.

## How a request moves round 20

- **One step, three ways to move it**: from `lg` the scroll moves it (each third of the short scroll); the play button
  (now on every screen) moves it every 2.5s; a click on a step (each step is a button) jumps to it. The latest wins and
  play keeps going from there. Phones start playing, wide screens start paused.
- **The drop**: a small red blood drop (24px) rides the step line from dot to dot (0.6s, shared layout), and the red
  line fills behind it in the same 0.6s. The drop and the filled line are the section's one red; the dots it has
  reached turn ink.
- **The card**: the status chip slides up, the donor row slides in from the left with a made-up name ("Example" card),
  a green tick pops once on Done, and a 3px ink bar along the card foot shows the third it is in.
- **Hint**: wide screens, while paused at step 1, "Scroll to follow the request, or press play" with a softly moving
  arrow. It goes as soon as the request moves and does not come back in that visit.
- Reduced motion: unchanged (all three statuses side by side, the whole line drawn, no drop, no timer, no buttons).

## Motion pass round 20

Nothing new moves; a few moving things became easier to see.

- Map ripple for a new request: rings start stronger (opacity 0.8), stroke 2.2px, 1.8s.
- Stats band "+N" beside a number that grew: 17px instead of 14px and stays 2.4s instead of 1.2s.
- "Just now" list: a new line slides in over 0.6s instead of 0.42s.
- Open requests, home and requests page: a card that leaves fades over 0.5s instead of 0.35s.

## FAQ round 21 (with two corrections)

- **Corrections**: Stories get the ← → arrows back (wide screens: the empty corner under the path; narrower: the foot
  of the card); an arrow holds the auto-advance like a tab. "How a request moves" is scroll only again from `lg` (no
  play button there, hint "Scroll to follow the request"); phones keep autoplay and pause / play.
- **Layout**: the faq lays out both columns itself. From `lg` the left column has the heading, a round "Search
  questions" box and "Still unsure? Write to us"; phones get the search above the list and the link under it.
- **Groups**: All | Giving blood | Your privacy & requests, as pressed pills (ink when on). The search filters live on
  question and answer, inside the chosen group; no match shows a dashed "No match. Write to us below." box.
- **Write to us**: scrolls to Contact and starts the message with "Question: " plus the search words, cursor at the end
  (a `contact:prefill` window event that contact.tsx listens for).
- **Answers**: several can be open. They open with height and fade (250ms, `.faq-content`), the + turns to × on an ink
  disc. Where it fits an answer ends with one ink link (the quiz `#can-i-donate`, `#how-it-works`, /dashboard/my-donation-requests)
  and every open answer has "Copy link". Each question is `#faq-<slug>`: opening one writes it to the address bar
  without a jump, and a page opened with it opens that answer and scrolls to it.
- Keyboard: radix accordion (Enter / Space, arrows between questions). Reduced motion: no animation.

## Contact round 22

- **One red**: the Send button is the only red in the section. The phone / email icon circles are neutral (`bg-muted`).
- **Phone / email cards**: the whole card calls or writes (stretched link). Hover lifts it 2px with an ink border;
  keyboard focus rings the card. A small "Copy" button sits on top (icon only on phones, "Copied" for 2s). Under them:
  "Usually replies within a day · 9 AM–9 PM (GMT+6)".
- **Urgent shortcut** (22b: in the left column under the cards and the reply line, so both columns end level on lg;
  phones read intro, cards, this box, form), a dashed box: "Need blood right now? Posting a request is faster than writing to
  us." with an outline "Post a request" (/dashboard/create-donation-request).
- **Topic**: optional pills Donating · A request · The site · Other, real radios (fieldset "What is it about?"), ink
  when on. Sent as `topic` (donating / request / site / other, "other" when none is picked).
- **Fields**: logged in, name and email start from the profile until the visitor types there. Errors show inline once a
  field is left or after a send, and clear as the visitor fixes them. A send with errors focuses the first one. The
  message has a "n / 2000" counter (amber past 90%); limits follow the server (name 80, message 10–2000).
- **Sent**: the card turns into a thank-you state (green tick, "Thanks, <first name>.", "We'll reply to <email> within a
  day.", "Send another"), focus moves to its heading. The FAQ `contact:prefill` event still fills the message (and
  brings the form back if the thank-you state was showing).

### Contact round 22b

- The message placeholder follows the topic (donating / request / site; none for Other or no topic). Only the
  placeholder changes, never the text.
- Sending: "Sending…" with a spinner (still under reduced motion), the button is disabled and a second submit is
  ignored. Ctrl / Cmd + Enter in the message sends.
- Draft: name, email, topic and message are kept in sessionStorage (`bb:contact-draft`) and come back after the first
  paint (the page stays static). It is removed after a send, or when the message is empty and no topic is picked.

## Footer round 23

- **Closing call** (`layout/closing-call.tsx`, in SiteShell above the footer, not on /login or /register): "One
  donation can help up to 3 people." with one red button ("Join as a donor" → /register, or "Post a request" when
  logged in) and an outline "Find blood" → /search. Page colour with a top hairline, calm.
- **Socials**: `SOCIAL_LINKS` in lib/site.ts, GitHub · LinkedIn · Facebook · X, new tab, `rel="noopener noreferrer"`,
  aria-label "<Name> profile". Neutral rings as before.
- **Bottom bar**: "© year BloodBridge · Built by MD. FOISAL" (GitHub), a live line "● n donors ready · m open requests"
  (green dot; the stats band's own query key, so the home page asks once; every 60s; nothing while loading or on error),
  and "Back to top" (smooth, instant under reduced motion; focus goes to the logo). The emergency note stays under them.
- **Phones**: brand and socials on top, then the link groups two by two (Donate | Account, About | Contact); the email
  breaks after the @.

## Hero map tour round 24

- **Far jumps** (`map/tour-order.ts`): only places with an open request. The next stop is in another division than this
  stop and the one before, and at least 120 km away; failing that, another division and far; then just far; then any.
  Among those the place not shown for the longest goes first. Live: Dhaka → Rangamati → Sirajganj → Jashore →
  Brahmanbaria → Pabna. `map/bd-division-of.ts` is a small generated id → division table, so this works before the shapes load.
- **Timing**: the first move after 3s, then every 6s. The clock is the caption's 2px progress line: when it fills the map
  moves on, and it pauses (not restarts) on hover, keyboard focus, off screen, zoom and a hidden tab.
- **Flight**: a small red drop flies from the last stop to the new one on a curve bent upward (1s, ease in-out, turning
  with the path) while its thin red trail draws and then fades; the nearest lines, the donor drop and the rest wait
  for it.
- **Caption + one control**: top right of the map from `sm` (the empty corner above Sylhet), under the map on phones.
  "Now: Rangamati" / "1 open request · nearest donor 50 km" (the panel's own numbers), cross-fading per stop, with a
  round pause / play button (aria "Stop moving the map" / "Move the map again"); it replaces the text link in the legend.
  Stopped: "Map stopped · Play to tour the open requests". A pick on the map or in the search still stops it.
- Reduced motion: no caption, no tour, no flight.

## Profile maps round 25

- The profile's three maps (cover banner, donor card front and its png, "Your area") use the soft land look through
  `profile/soft-land.tsx`: pale land with a soft shadow, thin district edges (loaded after first paint from the hero's
  shapes file and kept), and the member's own district raised (white, lifted 3.5 units with a shadow under it) with its
  centre marked. One red at most: the outline and mark are red only while an open request sits in that district (the
  hero's public pins list), else ink.
- Cover: the land three times the banner's height, slid so the own district sits on the middle line, on a plain green
  tint (the dot grid is gone). Card: fixed light colours in both themes; the png draws the same with Path2D
  (`drawSoftLand`), right-aligned in the card's map box. Your area: 15-unit mark so it still shows at 96px.
- Round 25b: `MiniMap` itself (not-found, the login / register aside, dashboard "Where the open requests are") is now
  the same soft land drawing: pale land, thin district edges, no dots. A place with an open request is filled red at
  42% with a red edge (coverage), or gets a red centre mark (one hit); nothing else is red. Until the edges load the
  marked places show as red dots at their centres.

## Toasts round 25c

- No more rich colours. A toast is a card like the others: card colour, thin border, `--radius-xl`, the soft card
  shadow, the site font (sonner's own system font is overridden). A small round status mark leads it: green tick
  (success), red cross (error), amber triangle (warning), ink "i" (info); a plain toast has no mark.
- Bottom right from sonner's desktop width, 84px up so it clears the chat button; on phones it runs across the bottom,
  also above the chat button. Close button only on hover or keyboard focus. Motion 260ms, none with reduced motion.
- The toast texts are unchanged.

## Hero map round 28: need and help, the flight from a donor

- District fills from live data: a soft red fill and edge where a request is open; the same weight in green where a
  request got a donor in the last 48h (in progress or done, by updatedAt; `GET /stats/helped?hours=48`, rows of
  { districtId, count, lastAt }). Red wins. Hover and the picked district never take either colour. Off while the blood group colours are on.
  Legend "Donor found, last 48h" only when there is green. A server without the endpoint means no green, no error.
- The tour's flight now starts at the district of the nearest donor of the stop's request group (`drop.from`) and lands
  on the patient's district; no such donor (or donors right there) means no flight. While it flies the older donor drop
  is left out, so one drop makes the journey. Caption: "1 open request · donor from Chattogram, 50 km".

## Copy round 33: plain words

- Hero: "Find a blood donor near the patient." and one plain line on what the site does.
- Stories end on facts, not punchlines; initials stand in for the stock faces, with the sample note above the card.
- The stats band is "Activity so far" with a "Sample data" pill. The "help up to 3 people" line stays only in the
  donations popover, where it explains the count. The closing call heading is "Join as a donor" ("Post a request"
  when logged in). "Can I donate?" facts are a short plain list. Eyebrows that repeated the title are gone.
- CSS section comments use names, not round numbers.
