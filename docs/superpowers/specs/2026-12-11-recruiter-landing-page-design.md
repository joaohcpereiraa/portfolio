# Recruiter landing page — design

## Intent

Recruiters should get the basics first and fast: who João is, what he does, where he's worked, what he's built, and how to reach him or grab the CV. The 3D bedroom (and the macOS desktop behind it) stays as an opt-in for anyone who wants to explore. Today visitors land straight in the room; the room becomes the second step.

The page follows the style of harrisonwheeler.com closely: same structure, same palette (mint + pink on near-black), same motion (timings and easings measured from the live site). His logo, photo, copy and code are not reused; his paid fonts are replaced with free lookalikes.

## Goals

- A scrolling, editorial landing page is the first thing every visitor sees.
- The animations match Harrison's site: intro sequence, fade-up reveals, pinned about text beside a scrolling timeline, sticky stacking work cards, nav brand appearing after the hero.
- A subtle, smooth way into the room ("Enter the room"), with a way back.
- Works on phones (the room is desktop/tablet only; the page is not).

## Non-goals

- No changes to the room's contents, the boot screen, or the desktop.
- No newsletter popup, podcast, community, talks or press sections (his site has them; João has no equivalent).
- No CMS or new content source; all content comes from `src/shared/constants`.

## Anti-goals

- A recruiter has to touch 3D to find the CV or contact details.
- The page feels like a clone with someone else's name swapped in (no copied logo, imagery or copy).
- Motion that makes the page feel slow: content must be readable within ~2s of load, and `prefers-reduced-motion` turns every animation off.

## Approaches considered

- **A. Promote the existing Quick view (`src/landing/`) into the front door, restyled.** — chosen. Reuses the content wiring that already exists, one page instead of two, phones covered.
- B. A brand-new page, keeping the Quick view inside the room. Rejected: two pages showing the same content will drift.
- C. A page that scrolls into the room. Rejected: more cinematic but harder, and recruiters can hit 3D by accident.

## Flow and phases

`src/shared/store/boot.js` gains a new first phase:

```
home → landing (room) → entering → booting → desktop
```

- `home`: the recruiter page. Default phase for a fresh session.
- New actions: `enterRoom()` (home → landing), `goHome()` (landing → home).
- `powerOff()` from the desktop returns to `home` (was `landing`).
- **The room has its own URL hash, `#room`** (decided by João):
  - `enterRoom()` pushes `#room` onto history (`pushState`); `goHome()` goes back to the plain URL.
  - Browser Back from the room returns to the page with the same fade; Forward re-enters the room. Both are driven from `popstate`/`hashchange` so they run the same transitions as the buttons.
  - Opening a link with `#room` (shared or bookmarked) starts in the room, skipping the page intro.
  - Refreshing in the room stays in the room.
- Desktop refresh behaviour unchanged: once the desktop has been reached in this session, a refresh goes straight to the desktop (sessionStorage wins over the hash). Refreshing on the page returns to `home`.
- `powerOff()` clears `#room` so the desktop returns to the page.
- `Experience.jsx` renders `<Landing />` for `home`, `<Bedroom />` for `landing`/`entering`, as today for the rest.

### Room preload and the transition

- While on `home`, after the intro has finished, the bedroom's 3D assets start preloading in the background (e.g. drei `useGLTF.preload` / mounting the Canvas hidden with `frameloop="never"`; builder's choice, as long as it doesn't hurt the page's scroll smoothness).
- "Enter the room" → the page fades to black (`#0d0c11`) over ~0.6s, phase switches to `landing`, the room fades in from black over ~0.8s. If the room isn't loaded yet, the existing room Loader shows under the black.
- In the room, a small "← Back" pill (top-left, matching the room's existing UI style) calls `goHome()` with the same fade in reverse. Page scroll resets to top; the intro does not replay.
- The room's "Quick view" button and the `small-screen` fallback's "See the quick view" are removed; on small screens the "Enter the room" CTA is hidden and the small-screen message is never reached from the page.

## Visual style

Tokens (from the live site):

| Token | Value |
|---|---|
| background | `#0d0c11`; hero gradient `#131217 → #131217 55% → #0d0c11` |
| text | `#ece9f1` |
| primary (links, active nav, years, primary button) | `#d0bcff` (lilac), primary button text `#381e72` |
| big name | mint gradient, bottom-to-top `#e4fbea 0% → #cef6d9 20% → #b9f2c8 48%` |
| tagline / work titles | pink `#ffd8e4` |
| load bar | `linear-gradient(90deg, #ffe9f0, #ffd8e4, #ff9ec4)` |
| ghost button | bg `rgba(255,255,255,.08)`, border `rgba(255,255,255,.18)` |
| grid lines | `#211f29`, 40px cells, `opacity .5`, masked `linear-gradient(#000 60%, transparent)` |

Fonts (Google Fonts):

- Display (name, section titles, years, work titles): **Anton**, uppercase, rendered with `transform: scaleY(1.5)` for the name (as his) and a smaller stretch (~1.3) for titles.
- Serif (tagline, about paragraph, card blurbs): **Merriweather** 300.
- Mono (nav, buttons, labels): **IBM Plex Mono** 400/500.
- Body/UI fallback: Helvetica Neue stack.

Hero name: ~15vw (his is 238px at 1478px wide), letter-spacing −1%, two words on one line on desktop, breaks to two lines on mobile.

## Page structure (top to bottom)

1. **Nav** — pill centred at top: `position: fixed`, `top: 16px`, `background: rgba(13,12,17,.6)`, `backdrop-filter: blur(14px) saturate(1.4)`, 1px `rgba(255,255,255,.08)` border, `padding: 14px 32px`, gap 30px, mono 0.95rem. Links: Home (active, lilac), Work (scrolls to section), CV (opens `cvUrl`), **Enter the room ✦** (only ≥ tablet width). Left brand (JP monogram + "João Pereira") is hidden until the hero scrolls out of view.
2. **Hero** — full viewport. Faint grid background, large "JP" monogram centred behind the name, the mint name, pink serif tagline (`profile.role` / a one-liner), two pill buttons: "Get in touch →" (mailto from `aboutCard`) and "Connect on LinkedIn ↗" (from `socials`).
3. **About + timeline** — two columns. Left: large serif paragraph (`aboutCard.summary`), sticky at `top: 120px`, with a "Download CV" ghost button. Right: tilted photo (`/images/joao.png`, ~3° rotation) with a circular rotating text badge on its lower-left corner (text e.g. "FULL-STACK DEVELOPER · PORTO ·"), then the career timeline from `careerTimeline`: for each entry, the start year in Anton lilac, then logo (`placeLogos`) + place + title. Newest first.
4. **Skills** — compact section: Anton title "Stack", a wrapped row of tech chips (icon + name) from the existing skills data. Not on his site; kept small.
5. **Selected work** — centred Anton title "Selected Work", a one-line serif subtitle, then one large card per project in `landingProjects`: rounded dark card, left text (pink Anton title, serif one-liner, tech chips, links), right screenshot (`image`), alternating sides. Cards are `position: sticky` with `top: 96px + 8px × index`, so they stack on scroll.
6. **Come inside** — rounded block, Anton "Come inside", serif line ("Prefer to explore? Step into my room and find everything in 3D."), lilac button "Enter the room →". Hidden on small screens (replaced by nothing).
7. **Footer** — name, email, GitHub, LinkedIn, CV, © year.

## Motion spec (measured from his site)

Shared easing: `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`.

**Intro (plays once per session; skipped on `goHome()` and under reduced motion):**

| Element | Animation |
|---|---|
| Load bar (fixed top, 3px, z 9999) | `scaleX 0 → 1` by 80%, then fades out; 1.4s `ease`, transform-origin left |
| JP monogram | `filter: brightness(1)` held to 30%, then → `brightness(0)`; 1.4s `ease`, 0.1s delay; opacity .85 |
| Hero content (name, tagline, buttons) | `opacity 0, translateY(48px) → 1, 0`; 0.7s `--ease-out`, 1.5s delay |
| Grid background | `background-position 0 → -40px 0`, 10s linear, infinite |

While the intro runs, page scroll is locked (his `hero-intro-lock`); unlocked when the content rise ends.

**Scroll:**

| Element | Animation |
|---|---|
| `[data-reveal-up]` blocks (about text, photo, work section, come-inside, etc.) | from `opacity 0, translateY(30px)`; CSS transition 0.75s `--ease-out` on both, triggered once when entering the viewport (IntersectionObserver, ~15% visible) |
| Timeline groups | from `opacity 0, translateY(48px)`; 0.45s `--ease-out`, each triggered as it enters |
| Nav brand | fades in (0.2s) when the hero's bottom passes the nav; out again when scrolling back |
| Work cards | CSS sticky stacking (no JS) |
| Badge ring | `rotate 360°` 28s linear infinite; centre burst the same in reverse |
| Buttons | hover: `transform 0.15s`, colours 0.2s |

The existing GSAP + ScrollTrigger setup can drive these, or plain CSS transitions + IntersectionObserver (closer to his implementation); builder's choice, behaviour must match the table.

## Code layout

- Reuse `src/landing/` (alias `#landing`). `Landing.jsx` becomes the full page (no longer a dialog; no close button). Sections live in `src/landing/components/sections/`; existing Hero/Journey/Skills/Projects are rewritten to the new design (rename Journey → About/Timeline as fits).
- The old Quick view styles in `index.css` (`#landing …`, lines ~1634–2046) and `landing/data/backdrops.js` are replaced.
- Fonts added via `index.html` `<link>`.
- README "intro sequence" and architecture sections updated for the new `home` phase.

## Constraints

- React 19 + Vite + Tailwind 4 + GSAP already in the project; no new dependencies needed.
- Assets go through `assetUrl` (GitHub Pages base path).
- Don't regress the room's load time when entering directly after the page.
- João verifies visually; no build/dev-server runs or commits unless he asks.

## Calls made during review (João to check)

- **JP monogram:** no logo asset exists; the monogram is "JP" set in Anton (stretched like the name), used both as the big hero piece and the nav brand. Can be swapped for an SVG mark later.
- **Stack chips:** source is `techStack` (complete list); icons come from `skillsOrbit` where a matching name exists, otherwise a name-only chip.
- **Timeline grouping:** entries sharing a start year sit under one year marker.
- **Page scrolling:** `html, body` are `overflow: hidden` today; the page scrolls inside its own full-viewport container (as the Quick view does) so the room/desktop are unaffected.

## Left to the builder

- Exact copy for the tagline and the badge ring text (draft something from `career.json`, João will tweak).
- Preload technique for the room.
- Breakpoints and mobile sizing (his site: name breaks onto two lines, columns stack).
- GSAP vs CSS/IntersectionObserver for reveals.
