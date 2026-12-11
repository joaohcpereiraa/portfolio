import { useEffect, useRef } from "react";
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import countriesTopo from "world-atlas/countries-110m.json";
import { MAP_PINS } from "../../../data/mapPins";
import { ROUTE } from "../../../data/travel";
import { reducedMotion } from "../../../utils/motion";

const countries = feature(countriesTopo, countriesTopo.objects.countries).features;
const visited = new Set(MAP_PINS.map((p) => p.name));
const GRATICULE = geoGraticule10();
const LAST = ROUTE.length - 1;

// ─── The trip, in seconds. It loops: spin in → zoom to home → hop stop to
// stop (the line drawing, a dot leading it) → pull back out → rest.
const SPIN_IN = 1.1;
const ZOOM_IN = 0.85;
const LEG = 0.7;
const HOLD = 0.9;
const ZOOM_OUT = 1;
const REST = 1.4;
const ZOOM = 4.6;

const T_ZOOM = SPIN_IN;
const T_TRAVEL = T_ZOOM + ZOOM_IN;
const T_HOLD = T_TRAVEL + LAST * LEG;
const T_OUT = T_HOLD + HOLD;
const T_REST = T_OUT + ZOOM_OUT;
const LOOP = T_REST + REST;

const smooth = (t) => t * t * (3 - 2 * t);

const HOME = ROUTE[0].at;
const START = [HOME[0] - 110, 15]; // where the globe spins in from

// Camera for a moment of the loop: rotation centre, zoom, and how far along
// the route the line has drawn (in stops, fractional).
const cameraAt = (t) => {
  if (t < T_ZOOM) {
    const k = smooth(t / SPIN_IN);
    return { centre: geoInterpolate(START, HOME)(k), zoom: 1, along: 0 };
  }
  if (t < T_TRAVEL) {
    const k = smooth((t - T_ZOOM) / ZOOM_IN);
    return { centre: HOME, zoom: 1 + (ZOOM - 1) * k, along: 0 };
  }
  if (t < T_HOLD) {
    const along = (t - T_TRAVEL) / LEG;
    const i = Math.min(LAST - 1, Math.floor(along));
    const centre = geoInterpolate(ROUTE[i].at, ROUTE[i + 1].at)(smooth(along - i));
    return { centre, zoom: ZOOM, along: i + smooth(along - i) };
  }
  if (t < T_OUT) return { centre: ROUTE[LAST].at, zoom: ZOOM, along: LAST };
  if (t < T_REST) {
    const k = smooth((t - T_OUT) / ZOOM_OUT);
    const centre = geoInterpolate(ROUTE[LAST].at, ROUTE[Math.floor(LAST / 2)].at)(k);
    return { centre, zoom: ZOOM + (1 - ZOOM) * k, along: LAST };
  }
  return { centre: ROUTE[Math.floor(LAST / 2)].at, zoom: 1, along: LAST };
};

// When each stop is reached (for its landing pulse).
const arrivedAt = (i) => (i === 0 ? T_TRAVEL : T_TRAVEL + i * LEG);

const draw = (ctx, w, h, t) => {
  const { centre, zoom, along } = cameraAt(t);
  const radius = Math.min(w, h) * 0.36 * zoom;
  const projection = geoOrthographic()
    .rotate([-centre[0], -centre[1]])
    .translate([w / 2, h * 0.54])
    .scale(radius)
    .clipAngle(90);
  const path = geoPath(projection, ctx);
  const [cx, cy] = projection.translate();

  ctx.clearRect(0, 0, w, h);

  // Halo + sphere
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.9, cx, cy, radius * 1.25);
  halo.addColorStop(0, "rgba(120, 110, 255, 0.2)");
  halo.addColorStop(1, "rgba(120, 110, 255, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.25, 0, Math.PI * 2);
  ctx.fill();

  const sphere = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.35, radius * 0.1, cx, cy, radius);
  sphere.addColorStop(0, "#26252f");
  sphere.addColorStop(1, "#111017");
  ctx.fillStyle = sphere;
  ctx.beginPath();
  path({ type: "Sphere" });
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  path(GRATICULE);
  ctx.stroke();

  countries.forEach((f) => {
    ctx.beginPath();
    path(f);
    ctx.fillStyle = visited.has(f.properties.name) ? "rgba(208, 188, 255, 0.18)" : "#1d1c25";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.13)";
    ctx.lineWidth = 0.6;
    ctx.stroke();
  });

  // Route, drawn up to `along`
  const line = [];
  const full = Math.floor(along);
  for (let i = 0; i < LAST && i <= full; i++) {
    const seg = geoInterpolate(ROUTE[i].at, ROUTE[i + 1].at);
    const upTo = i < full ? 1 : along - full;
    for (let s = 0; s <= 24; s++) line.push(seg((s / 24) * upTo));
  }
  if (line.length > 1) {
    ctx.beginPath();
    path({ type: "LineString", coordinates: line });
    ctx.strokeStyle = "rgba(255, 216, 228, 0.9)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  const facing = centre;
  const onFront = (at) => geoDistance(at, facing) < Math.PI / 2 - 0.05;

  // Stops: dots for all, a landing pulse and a label once reached
  ROUTE.forEach((stop, i) => {
    if (!onFront(stop.at)) return;
    const [x, y] = projection(stop.at);
    const reached = i <= along + 0.02;

    ctx.beginPath();
    ctx.arc(x, y, reached ? 4.5 : 3, 0, Math.PI * 2);
    ctx.fillStyle = stop.home ? "#b9f2c8" : reached ? "#d0bcff" : "rgba(208, 188, 255, 0.45)";
    ctx.shadowColor = stop.home ? "#b9f2c8" : "#d0bcff";
    ctx.shadowBlur = reached ? 14 : 0;
    ctx.fill();
    ctx.shadowBlur = 0;

    const since = t - arrivedAt(i);
    if (reached && since >= 0 && since < 0.6) {
      const k = since / 0.6;
      ctx.beginPath();
      ctx.arc(x, y, 5 + k * 26, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 216, 228, ${0.8 * (1 - k)})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    if (reached && zoom > 1.6) {
      ctx.font = "600 16px 'Helvetica Neue', Helvetica, Arial, sans-serif";
      ctx.fillStyle = "#ece9f1";
      ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
      ctx.shadowBlur = 6;
      ctx.textAlign = stop.home ? "right" : "left";
      ctx.fillText(stop.home ? `${stop.name} · home` : stop.name, stop.home ? x - 12 : x + 12, y - 9);
      ctx.textAlign = "left";
      ctx.shadowBlur = 0;
    }
  });

  // The traveller: a glowing dot at the head of the line while it moves
  if (t >= T_TRAVEL && t < T_HOLD && line.length) {
    const head = line[line.length - 1];
    if (onFront(head)) {
      const [x, y] = projection(head);
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.shadowColor = "#ffd8e4";
      ctx.shadowBlur = 22;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  return { along, zoom };
};

// Full-screen view that opens when you click the globe in the room: the trip
// plays on its own and loops (the About-page scroll version, on a timer).
const GlobeView = ({ onClose }) => {
  const canvasRef = useRef(null);
  const counterRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let frame = 0;
    const start = performance.now();

    const render = (now) => {
      // Reduced motion: hold the finished route, zoomed in on it.
      const t = reducedMotion ? T_HOLD + 0.01 : ((now - start) / 1000) % LOOP;
      const { along, zoom } = draw(ctx, w, h, t);
      const counter = counterRef.current;
      if (counter) {
        const i = Math.min(LAST, Math.round(along));
        counter.style.opacity = zoom > 1.6 ? "1" : "0";
        counter.textContent = `${String(i + 1).padStart(2, "0")} / ${String(ROUTE.length).padStart(2, "0")} · ${ROUTE[i].name}`;
      }
      if (!reducedMotion) frame = requestAnimationFrame(render);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) render(performance.now());
    };

    resize();
    frame = requestAnimationFrame(render);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="globe-view" role="dialog" aria-label="Places I've been">
      <canvas ref={canvasRef} className="globe-view-canvas" aria-hidden="true" />

      <header className="globe-view-head">
        <p>Beyond the screen</p>
        <h2>Places I&apos;ve been</h2>
      </header>

      <p className="globe-view-counter" ref={counterRef} aria-hidden="true" />

      <button type="button" className="bedroom-back" onClick={onClose}>
        ← Back
      </button>
    </div>
  );
};

export default GlobeView;
