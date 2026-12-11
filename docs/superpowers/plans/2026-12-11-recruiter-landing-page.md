# Recruiter Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put an editorial, harrisonwheeler.com-style recruiter page in front of the 3D bedroom, with a fade into the room at `#room` and back.

**Architecture:** A new first boot phase `home` renders `src/landing/Landing.jsx` as a full scrolling page. Moving between `home` and the room goes through one black "curtain" fade, driven both by buttons and by browser history (`#room`). The page's motion is plain CSS (keyframes and transitions) plus one IntersectionObserver hook. Its styles live in their own plain CSS file.

**Tech Stack:** React 19, Vite 7, Zustand, GSAP (curtain only), plain CSS (`src/landing/landing.css`), Google Fonts.

**Spec:** `docs/superpowers/specs/2026-12-11-recruiter-landing-page-design.md` (read it: it holds the colour tokens, the motion tables and the page structure this plan refers to).

## Global Constraints

- **Testing:** the project has no test runner and the spec adds no dependencies. Each task is checked with `npm run lint` (must pass with no new errors) plus a visual checklist that **João runs himself**. Do not run `npm run dev`, `npm run build` or browser checks.
- **Commits:** do not commit or push unless João asks.
- **Assets:** go through `assetUrl` / `mapAssetPaths` (the GitHub Pages base path).
- **Colours:** use the exact values from the spec's token table (bg `#0d0c11`, text `#ece9f1`, primary `#d0bcff` / `#381e72`, mint name gradient, pink `#ffd8e4`, load bar gradient, grid `#211f29`).
- **Easing:** everything eases with `cubic-bezier(0.22, 1, 0.36, 1)`, except the load bar, the monogram dim (`ease`) and the linear loops.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` turns off every page animation. Content shows immediately and nothing is hidden.
- **CSS:** `@keyframes` go at the top level of the CSS file, never nested (Lightning CSS drops nested parents; see the comment in `index.css`).
- **Copy:** don't use Harrison's logo, photo, copy or code.

## Review Focus

1. **A `#room` link opened in a fresh tab:** it should start in the room with no page intro. Pressing "← Back" should land on the page without leaving the site, even though there's no history entry to pop (Task 1).
2. **Rapid Back/Forward or double-clicking "Enter the room":** this must not stack curtains or leave the screen black. While a curtain is running, new requests are ignored (Task 1).
3. **Desktop reached, then refresh:** the session flag wins over the hash, so the desktop shows. "Power off" returns to the page and clears `#room` (Task 1).
4. **Reduced motion and a slow font load:** the hero content must be visible and the page scrollable with no animation. The intro scroll lock must never stick (Task 2).
5. **Phones:** "Enter the room" (nav pill and the Come inside block) is hidden below 640px, the name wraps onto two lines, and the columns stack (Tasks 2–4).

---

## File map

| File | Responsibility |
|---|---|
| `src/shared/store/boot.js` | Phases incl. `home`; hash-aware initial phase; `enterRoom`, `goHome`, `powerOff` |
| `src/shared/utils/curtain.js` | `withCurtain(change)`: the one black fade used for every page↔room move |
| `src/shared/hooks/useRoomRoute.js` | Keeps phase and `#room` in sync on Back/Forward |
| `src/Experience.jsx` | Renders page / room / boot / desktop, mounts the curtain, uses `useRoomRoute` |
| `src/bedroom/Bedroom.jsx` | Removes Quick view; adds "← Back" pill |
| `src/landing/Landing.jsx` | Page root: scroller, nav, sections, reveal hook |
| `src/landing/landing.css` | All page styles and keyframes (replaces the `#landing` block in `index.css`) |
| `src/landing/data/content.js` | Tagline, badge text, `groupTimelineByYear`, `stackChips` |
| `src/landing/hooks/useReveal.js` | IntersectionObserver reveals and nav-brand toggle |
| `src/landing/hooks/useIntro.js` | Once-per-session intro flag and scroll lock |
| `src/landing/components/sections/{Nav,Hero,About,Stack,Work,ComeInside,Footer}.jsx` | One section each |

Deleted: `landing/components/sections/{Journey,Skills,Projects}.jsx`, `landing/components/ui/SectionTitle.jsx`, `landing/data/backdrops.js`, `landing/hooks/useScrollEffects.js`.

---

### Task 1: The `home` phase, `#room` routing and the curtain

**Files:**
- Modify: `src/shared/store/boot.js`
- Create: `src/shared/utils/curtain.js`, `src/shared/hooks/useRoomRoute.js`
- Modify: `src/Experience.jsx`, `src/bedroom/Bedroom.jsx`, `src/index.css` (remove `.bedroom-quick`; remove the `.small-screen button` rule; add `.bedroom-back` and `#curtain`)
- Modify: `src/landing/Landing.jsx` (temporary stub, replaced in Task 2)

**Interfaces:**
- Produces:
  - `useBootStore` phases: `"home" | "landing" | "entering" | "booting" | "desktop"`.
  - `enterRoom({ push = true } = {})`: sets `"landing"`. When `push`, it calls `history.pushState({ room: true }, "", "#room")`.
  - `goHome({ push = true } = {})`: sets `"home"`. When `push`, it calls `history.replaceState(null, "", location.pathname + location.search)`.
  - `powerOff()`: clears the session flag, calls `replaceState` to drop the hash, and sets `"home"`.
  - `withCurtain(change: () => void): boolean`: returns `false` and does nothing if a curtain is already running.
  - `leaveRoom()`: exported from `useRoomRoute.js`. It's the one call the Back pill uses. If `history.state?.room` is set, it calls `history.back()` (the popstate handler runs the curtain). Otherwise it calls `withCurtain(() => goHome())`.
  - `ROOM_HASH = "#room"`, exported from `boot.js`.

- [ ] **Step 1: Initial phase in `boot.js`.** The order is: session flag set → `"desktop"`; else `location.hash === "#room"` → `"landing"`; else `"home"`. Update the phase comment block at the top of the file to list `home`. Remove `skip` only if nothing calls it (`grep -rn "skip()" src`).
- [ ] **Step 2: `withCurtain` in `curtain.js`.** Use a GSAP timeline on `#curtain`: opacity `0 → 1` over 0.6s (`power2.in`), then call `change()`, then opacity `1 → 0` over 0.8s (`power2.out`) after a 0.1s hold. A module-level `running` flag blocks re-entry until the timeline completes. Under reduced motion, call `change()` immediately.
- [ ] **Step 3: `useRoomRoute()` hook.** It listens to `popstate`. If the hash is `#room` and the phase is `"home"`, it runs `withCurtain(() => enterRoom({ push: false }))`. If there's no hash and the phase is `"landing"`, it runs `withCurtain(() => goHome({ push: false }))`. In every other phase it ignores the event. It also exports `leaveRoom()` as described above.
- [ ] **Step 4: `Experience.jsx`.**
  - Render `<Landing />` for `"home"`.
  - Call `useRoomRoute()`.
  - Render `<div id="curtain" />` last. CSS: `position: fixed; inset: 0; background: #0d0c11; opacity: 0; pointer-events: none; z-index: 10000`.
- [ ] **Step 5: `Bedroom.jsx`.**
  - Delete the `Landing` import, `quickView` state, the "Quick view" button, the `<Landing>` render and the small-screen button. Keep the small-screen message.
  - Add `<button className="bedroom-back" onClick={leaveRoom}>← Back</button>`, shown when `phase === "landing" && !focused`. Style it like the removed `.bedroom-quick` (top-left pill, same classes).
- [ ] **Step 6: Temporary `Landing.jsx` stub.** A full-screen `#0d0c11` div with one button, "Enter the room", that calls `withCurtain(() => useBootStore.getState().enterRoom())`.
- [ ] **Step 7: Lint.** Run `npm run lint`. Expected: no new errors.
- [ ] **Step 8: João's visual check.**
  - A fresh tab shows the stub, and the button fades into the room with the URL ending in `#room`.
  - Browser Back fades to the stub, and Forward fades back into the room.
  - "← Back" in the room returns to the stub.
  - Opening `…/#room` in a new tab starts in the room, and "← Back" returns to the stub without leaving the site.
  - Refreshing in the room stays in the room.
  - Reaching the desktop and refreshing keeps the desktop.
  - Power off returns to the stub with no `#room` in the URL.
  - Double-clicking "Enter the room" runs only one fade.

### Task 2: Page shell, fonts, nav, hero and intro

**Files:**
- Modify: `src/index.css` (line 1: add `Anton`, `Merriweather:wght@300;400;700`, `IBM+Plex+Mono:wght@400;500` to the Google Fonts `@import`)
- Create: `src/landing/landing.css`, `src/landing/hooks/useIntro.js`, `src/landing/data/content.js`, `src/landing/components/sections/Nav.jsx`
- Rewrite: `src/landing/Landing.jsx`, `src/landing/components/sections/Hero.jsx`

**Interfaces:**
- Consumes: `withCurtain`, `useBootStore.enterRoom` (Task 1); `profile`, `socials`, `aboutCard`, `cvUrl` from `#constants`.
- Produces:
  - `content.js`:
    - `TAGLINE = "Full-stack developer building products end-to-end, from the API to the pixels."`
    - `BADGE_TEXT = "FULL-STACK DEVELOPER · PORTO · OPEN TO WORK · "`
  - `enterRoomFromPage()`, also exported from `content.js`: calls `withCurtain(() => useBootStore.getState().enterRoom())`. Used by the Nav and ComeInside.
  - `useIntro(): { playing: boolean }`: `true` only on the first `home` mount of the session (sessionStorage key `portfolio:intro-played`, set as soon as it starts). It is `false` under reduced motion. It flips to `false` after 2200ms.
  - Root markup:
    - `<div id="home" className={playing ? "intro" : ""}>`
    - inside it, `<div className="home-scroller">`, which holds every section. It is the scroll container: `position: fixed; inset: 0; overflow-y: auto`.
  - `id="work"` on the Work section (Task 4) for the nav link.

- [ ] **Step 1: Tokens and base styles in `landing.css`.** Put CSS variables on `#home` with the spec's token values, plus `--ease-out`. Add font stacks: `--display: Anton, "Helvetica Neue", sans-serif`, `--serif: Merriweather, Georgia, serif`, `--mono: "IBM Plex Mono", ui-monospace, monospace`. Import `./landing.css` in `Landing.jsx`.
- [ ] **Step 2: `Nav.jsx`.**
  - Brand on the left: "JP" in `--display` plus "João Pereira". It's hidden unless `#home.show-brand` is set; fade 0.2s.
  - The centred pill uses the spec's nav values exactly. Links: Home (active, scrolls the scroller to top), Work (scrolls `#work` into view, smooth), CV (`cvUrl`, new tab), and "Enter the room ✦" (`enterRoomFromPage`, hidden below 640px).
- [ ] **Step 3: `Hero.jsx`.** It's a full-viewport section.
  - **Grid:** a `::before` with the spec's grid values and mask, plus the `hero-grid-pan` loop (`background-position 0 0 → -40px 0`, 10s linear infinite).
  - **Monogram:** a "JP" in `--display` centred behind the name. It's huge (about 44vh tall), `opacity: .85`, colour `#dcdcdc`, `z-index` below the name.
  - **Name:** `<h1>` reading "João Pereira" in `--display`, uppercase. Font size `clamp(64px, 16vw, 240px)`, `letter-spacing: -0.01em`, `transform: scaleY(1.5)`. It uses the mint gradient clipped to the text. It wraps to two lines below 640px.
  - **Tagline:** `TAGLINE` in `--serif` 300, pink, `clamp(20px, 2.2vw, 32px)`.
  - **Buttons:**
    - "Get in touch →" is a `mailto:` built from the `aboutCard` row whose label is `email`, styled as the primary button.
    - "Connect on LinkedIn ↗" uses the `socials` entry whose text is `LinkedIn`, styled as the ghost button.
    - Both are mono 1.05rem pills, height 56px. Hover uses `transform 0.15s` and colours 0.2s.
- [ ] **Step 4: Intro keyframes, active only under `#home.intro`.** All values come from the spec's motion table.
  - **Load bar:** a fixed div, 3px, z 9999, `transform-origin: left`, `hero-load` 1.4s `ease` forwards. The keyframe goes `scaleX(0)` → `scaleX(1)` at 80% → opacity 0 at 100%.
  - **Monogram dim:** `hero-logo-tone` 1.4s `ease` 0.1s both. It holds `brightness(1)` until 30%, then moves to `brightness(0)`.
  - **Content rise:** `.hero-content` uses `hero-content-rise` 0.7s `--ease-out` 1.5s both, from `opacity 0, translateY(48px)` to its final state.
  - **When the intro doesn't play:** the monogram rests at `brightness(0)` and the content is visible.
- [ ] **Step 5: Scroll lock.** Set `.home-scroller { overflow-y: hidden }` while `#home.intro` is set.
- [ ] **Step 6: Reduced-motion block in `landing.css`.** It sets `animation: none` and `transition: none` on everything under `#home`. The monogram rests dimmed.
- [ ] **Step 7: Lint.** Run `npm run lint`. Expected: no new errors.
- [ ] **Step 8: João's visual check.**
  - In a fresh tab, the pink bar fills the top, the light JP fades to black, and the mint name, tagline and buttons rise in at about 1.5s.
  - Scrolling is blocked until then.
  - A refresh in the same tab shows no intro.
  - The grid drifts slowly.
  - At phone width, the name breaks onto two lines and there's no room pill.
  - The nav brand is hidden at the top of the page.

### Task 3: About, photo badge, timeline and scroll reveals

**Files:**
- Create: `src/landing/hooks/useReveal.js`, `src/landing/components/sections/About.jsx`
- Modify: `src/landing/data/content.js`, `src/landing/Landing.jsx`, `src/landing/landing.css`

**Interfaces:**
- Consumes: `aboutCard.summary`, `careerTimeline`, `placeLogos`, `cvUrl` from `#constants`; `BADGE_TEXT` (Task 2); `.home-scroller` root (Task 2).
- Produces:
  - `groupTimelineByYear(timeline) -> Array<{ year: string, entries: TimelineEntry[] }>`. The year is the first four-digit number in `entry.period`. Groups are ordered newest year first, and entries keep their order within a group, newest first.
  - `useReveal(rootRef)` does three things:
    - It observes `[data-reveal-up]` and `.timeline-group` inside the scroller (IntersectionObserver `root` = `.home-scroller`, `threshold: 0.15`). It adds `is-in` once, then unobserves.
    - It observes the hero with `rootMargin: "-80px 0px 0px 0px"`. When the hero isn't intersecting, it adds `show-brand` to `#home`, and removes it when it is.
    - Under reduced motion, it adds `is-in` to all of them at once.

- [ ] **Step 1: `About.jsx`.** It's a two-column grid that stacks below 900px.
  - **Left column:** `aboutCard.summary` in `--serif` 300, `clamp(22px, 2.4vw, 32px)`, line-height 1.45. It's `position: sticky; top: 120px` and carries `data-reveal-up`. Below it sits a "Download CV" ghost button (`cvUrl`).
  - **Photo:** `/images/joao.png` (via `assetUrl`), rotated 3°, radius 6px, with `data-reveal-up`.
  - **Badge:** an SVG circle with `BADGE_TEXT` on a `textPath` sits over the photo's lower-left corner.
    - The ring rotates with `badge-spin` 28s linear infinite.
    - The centre starburst (8 thin lines) runs the same animation in reverse.
  - **Timeline:** below the photo, built from `groupTimelineByYear(careerTimeline)`. Each `.timeline-group` contains:
    - the year in `--display`, lilac, `scaleY(1.3)`;
    - one row per entry: logo from `placeLogos[entry.place]` in a 48px rounded square, `place` in bold, `title` muted.
- [ ] **Step 2: Reveal styles.**
  - `[data-reveal-up]` starts at `opacity: 0; transform: translateY(30px)`, with `transition: opacity .75s var(--ease-out), transform .75s var(--ease-out)`. `.is-in` sets it to `opacity 1, none`.
  - `.timeline-group` is the same, but with `48px` and `.45s`.
- [ ] **Step 3: Wiring.** Call `useReveal(rootRef)` in `Landing.jsx`. Also add `data-reveal-up` to nothing in the hero (the intro handles the hero).
- [ ] **Step 4: Lint.** Run `npm run lint`. Expected: no new errors.
- [ ] **Step 5: João's visual check.**
  - Scrolling past the hero shows "JP João Pereira" at the nav's left, and it hides again when scrolling back up.
  - The paragraph and the photo each fade up 30px.
  - The paragraph stays pinned while the timeline scrolls past.
  - Each year group fades up as it arrives.
  - The two 2025 entries sit under one "2025".
  - The badge spins slowly.
  - With OS reduced motion on, everything is visible and nothing moves.

### Task 4: Stack, sticky work cards, Come inside, footer, and removing the old Quick view

**Files:**
- Create: `src/landing/components/sections/{Stack,Work,ComeInside,Footer}.jsx`
- Modify: `src/landing/data/content.js`, `src/landing/Landing.jsx`, `src/landing/landing.css`
- Delete: `src/landing/components/sections/{Journey,Skills,Projects}.jsx`, `src/landing/components/ui/SectionTitle.jsx`, `src/landing/data/backdrops.js`, `src/landing/hooks/useScrollEffects.js`
- Modify: `src/index.css`. Delete the `#landing` block, from `/* ─── Quick view: the old landing page…` (about line 1634) up to just before `/* ─── macOS boot screen`, including its keyframes. Before deleting each keyframe, grep `src` to confirm nothing else uses it.

**Interfaces:**
- Consumes: `techStack`, `skillsOrbit`, `landingProjects`, `socials`, `aboutCard`, `cvUrl`, `profile`; `enterRoomFromPage` (Task 2); `data-reveal-up` (Task 3).
- Produces: `stackChips(techStack, skillsOrbit) -> Array<{ name: string, icon: string | null }>`.
  - It returns every `techStack` item, flattened, in order.
  - Each item's `icon` comes from the `skillsOrbit` item whose normalised name matches.
  - To normalise a name: lowercase it, strip a trailing `.js`, strip a trailing ` css` (but leave a bare `css` alone), then trim.

- [ ] **Step 1: `Stack.jsx`.** It has a `--display` title "Stack" (`scaleY(1.3)`) and a wrapped row of mono chips with an 18px icon when there is one. The section has `data-reveal-up`.
- [ ] **Step 2: `Work.jsx`.** It's a `<section id="work">` with a centred `--display` title "Selected Work" and a one-line serif subtitle ("A few things I've built, end to end.").
  - **Cards:** one card per `landingProjects` item, with `position: sticky; top: calc(96px + 8px * var(--i))`, where `--i` is the index. Background `#131217`, a 1px `rgba(255,255,255,.08)` border, radius 28px, padding about 56px, and `min-height: 70vh` so the stacking is visible.
  - **Text side:**
    - the pink `--display` name (uppercase, `scaleY(1.3)`, `clamp(40px, 5vw, 72px)`);
    - the serif `summary`;
    - the stack chips;
    - the link (`assetUrl(p.link)`, `linkLabel`) when present.
  - **Image side:** `p.image`. Sides alternate on odd indexes, and the card stacks vertically below 900px.
  - **Hover:** `transform .2s, border-color .2s` (border brightens).
- [ ] **Step 3: `ComeInside.jsx`.**
  - A rounded block with a radial lilac glow, `data-reveal-up`.
  - A `--display` heading, "Come inside".
  - The serif line "Prefer to explore? Step into my room and find everything in 3D."
  - A primary button "Enter the room →" that calls `enterRoomFromPage`.
  - The whole block is hidden below 640px.
- [ ] **Step 4: `Footer.jsx`.** Show the name, the email (`mailto`), GitHub, LinkedIn, CV and `© {new Date().getFullYear()}`, in mono, muted.
- [ ] **Step 5: Render order in `Landing.jsx`.** Nav, Hero, About, Stack, Work, ComeInside, Footer.
- [ ] **Step 6: Delete the old files and the old CSS block** listed above.
- [ ] **Step 7: Lint.** Run `npm run lint`. Expected: no new errors and no unresolved imports. Also run `grep -rn "SectionTitle\|useScrollEffects\|backdrops\|#landing {" src`, which should return nothing.
- [ ] **Step 8: João's visual check.**
  - The Stack chips show the full list, with icons where they exist.
  - The work cards pin and stack, each 8px below the last.
  - "Come inside" fades up, and its button fades into the room.
  - The footer links work.
  - At phone width the cards stack and "Come inside" is gone.
  - Nothing in the room mentions Quick view.

### Task 5: Room preload and docs

**Files:**
- Modify: `src/bedroom/components/items/WorldMap.jsx`, `src/bedroom/components/items/Posters.jsx`, `README.md`

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing new.

- [ ] **Step 1: Preload the textures.** Add `useTexture.preload(...)` at module level for the world map URL and for each poster image, the same way `Laptop.jsx` already calls `useGLTF.preload`. `Bedroom` is imported statically by `Experience.jsx`, so these run while the page is open and the room doesn't render until it's entered.
- [ ] **Step 2: README.**
  - Update "The intro sequence" so the phases read `home → landing → entering → booting → desktop`, and describe the recruiter page, `#room` and the curtain.
  - Update the Quick view mentions and the `src/landing/` line in the project structure.
- [ ] **Step 3: Lint.** Run `npm run lint`. Expected: no new errors.
- [ ] **Step 4: João's visual check.** After a minute on the page, "Enter the room" shows the room with little or no "Turning on the lights" loader.
