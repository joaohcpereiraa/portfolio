import { useEffect } from "react";

const EASE = 0.14; // how quickly the drawn line catches up with the scroll
const TIP_AT = 0.72; // the line's tip follows this height of the viewport

// One career path (an .home-path list): builds an SVG curve that weaves
// through every stop's dot, then draws it as the page scrolls, its tip
// following a point 72% down the viewport. A glowing head rides the tip, and
// each stop gets `is-in` once the line reaches it. Returns its cleanup.
const drivePath = (list, scroller) => {
  const svg = list.querySelector(".home-path-svg");
  const track = list.querySelector(".home-path-track");
  const line = list.querySelector(".home-path-line");
  const head = list.querySelector(".home-path-head");
  const stops = [...list.querySelectorAll(".path-stop")];
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  let length = 0;
  let stopYs = [];
  let drawn = 0;
  let target = 0;
  let frame = 0;

  // The line through every stop's dot (vertical tangents, so it swings
  // side to side between them).
  const build = () => {
    const box = list.getBoundingClientRect();
    const w = box.width;
    const h = box.height;
    // Each stop: its dot, and how far down its entries reach (the line
    // runs straight past them before swinging across, so it never crosses
    // the text).
    const points = stops.map((stop) => {
      const r = stop.querySelector(".path-dot").getBoundingClientRect();
      const bottom = stop.getBoundingClientRect().bottom - box.top;
      return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top, bottom };
    });
    stopYs = points.map((p) => p.y);

    const swing = (x0, y0, x1, y1) => {
      const dy = (y1 - y0) * 0.55;
      return ` C ${x0} ${y0 + dy}, ${x1} ${y1 - dy}, ${x1} ${y1}`;
    };
    // Straight down from the heading into the first dot, swinging across
    // between stops, and ending just past the last stop's entries.
    const first = points[0] ?? { x: w / 2, y: h };
    let d = `M ${first.x} 0 L ${first.x} ${first.y}`;
    points.forEach((p, i) => {
      if (i > 0) {
        const prev = points[i - 1];
        d += swing(prev.x, prev.bottom + 12, p.x, p.y);
      }
      d += ` L ${p.x} ${p.bottom + 12}`;
    });

    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    svg.querySelector("linearGradient")?.setAttribute("y2", h);
    track.setAttribute("d", d);
    line.setAttribute("d", d);
    length = line.getTotalLength();
    line.style.strokeDasharray = `${length}`;
    if (reduced) drawn = length;
  };

  // The length along the path whose point sits at height y (the path only
  // ever goes down, so a binary search finds it).
  const lengthAtY = (y) => {
    if (y <= 0) return 0;
    let lo = 0;
    let hi = length;
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (line.getPointAtLength(mid).y < y) lo = mid;
      else hi = mid;
    }
    return hi;
  };

  const paint = () => {
    line.style.strokeDashoffset = `${length - drawn}`;
    const tip = line.getPointAtLength(Math.max(0, drawn));
    head.setAttribute("cx", tip.x);
    head.setAttribute("cy", tip.y);
    head.style.opacity = drawn > 1 && drawn < length - 1 ? "1" : "0";
    stops.forEach((stop, i) => {
      if (tip.y >= stopYs[i] - 2) stop.classList.add("is-in");
    });
  };

  const tick = () => {
    frame = 0;
    drawn += (target - drawn) * EASE;
    if (Math.abs(target - drawn) < 0.5) drawn = target;
    paint();
    if (drawn !== target) frame = requestAnimationFrame(tick);
  };

  const onScroll = () => {
    if (reduced) return;
    const listTop = list.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    const next = lengthAtY(scroller.clientHeight * TIP_AT - listTop);
    // Never undraw: once a stretch of the path has appeared it stays.
    target = Math.max(target, Math.min(length, next));
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const rebuild = () => {
    build();
    drawn = Math.min(drawn, length);
    target = Math.min(target, length);
    if (reduced) {
      target = drawn = length;
      paint();
    } else {
      onScroll();
      paint();
    }
  };

  rebuild();
  const resize = new ResizeObserver(rebuild);
  resize.observe(list);
  scroller.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    resize.disconnect();
    scroller.removeEventListener("scroll", onScroll);
    cancelAnimationFrame(frame);
  };
};

// The career paths under the photo (About.jsx: Experience, then Education),
// each drawn on its own.
const useTimelinePath = (rootRef) => {
  useEffect(() => {
    const root = rootRef.current;
    const scroller = root?.querySelector(".home-scroller");
    if (!scroller) return;
    const cleanups = [...root.querySelectorAll(".home-path")].map((list) => drivePath(list, scroller));
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [rootRef]);
};

export default useTimelinePath;
