import { geoArea, geoCentroid, geoDistance, geoEquirectangular, geoGraticule10, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import countriesTopo from "world-atlas/countries-110m.json";
import { MAP_PINS } from "./mapPins";

// The countries visited (MAP_PINS), as [longitude, latitude] stops and a
// route between them, plus the globe's texture drawn from public-domain
// country outlines (world-atlas / Natural Earth).

const countries = feature(countriesTopo, countriesTopo.objects.countries).features;
const byName = new Map(countries.map((f) => [f.properties.name, f]));
const visited = new Set(MAP_PINS.map((p) => p.name));

// Centre of a country's main landmass (France's centroid would otherwise be
// dragged into the Atlantic by French Guiana, Spain's by the Canaries...).
const mainlandCentre = (f) => {
  if (f.geometry.type !== "MultiPolygon") return geoCentroid(f);
  const polygons = f.geometry.coordinates.map((coordinates) => ({ type: "Polygon", coordinates }));
  polygons.sort((a, b) => geoArea(b) - geoArea(a));
  return geoCentroid(polygons[0]);
};

// Home first, then always the nearest unvisited stop, then untangled (2-opt:
// reverse any stretch that makes the route shorter until nothing improves).
const buildRoute = () => {
  const stops = MAP_PINS.map((p) => ({ name: p.name, home: p.home, at: mainlandCentre(byName.get(p.name)) }));
  const start = stops.find((s) => s.home) ?? stops[0];
  const route = [start];
  const left = stops.filter((s) => s !== start);
  while (left.length) {
    const last = route[route.length - 1].at;
    left.sort((a, b) => geoDistance(last, a.at) - geoDistance(last, b.at));
    route.push(left.shift());
  }

  const d = (a, b) => geoDistance(a.at, b.at);
  for (let improved = true; improved; ) {
    improved = false;
    for (let i = 1; i < route.length - 1; i++) {
      for (let k = i + 1; k < route.length; k++) {
        const next = k + 1 < route.length ? route[k + 1] : null;
        const before = d(route[i - 1], route[i]) + (next ? d(route[k], next) : 0);
        const after = d(route[i - 1], route[k]) + (next ? d(route[i], next) : 0);
        if (after < before - 1e-9) {
          route.splice(i, k - i + 1, ...route.slice(i, k + 1).reverse());
          improved = true;
        }
      }
    }
  }
  return route;
};

export const ROUTE = buildRoute();
export const HOME = ROUTE[0];

// An equirectangular world (2:1), which wraps straight onto a three.js sphere.
export const drawGlobeTexture = (width = 2048) => {
  const height = width / 2;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const projection = geoEquirectangular()
    .scale(width / (2 * Math.PI))
    .translate([width / 2, height / 2]);
  const path = geoPath(projection, ctx);

  ctx.fillStyle = "#14132a";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  path(geoGraticule10());
  ctx.stroke();

  countries.forEach((f) => {
    ctx.beginPath();
    path(f);
    ctx.fillStyle = visited.has(f.properties.name) ? "#8f7cc9" : "#34323f";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });

  return canvas;
};
