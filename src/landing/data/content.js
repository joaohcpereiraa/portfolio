import { aboutCard, socials } from "#constants";
import useBootStore from "#shared/store/boot";
import { withCurtain } from "#shared/utils/curtain";

// Copy and data shaping for the recruiter landing page.

export const TAGLINE =
  "Full-stack developer building products end-to-end, from the API to the pixels.";

export const emailHref = aboutCard.rows.find((r) => r.label === "email")?.href;
export const linkedInHref = socials.find((s) => s.text === "LinkedIn")?.link;
export const githubHref = socials.find((s) => s.text === "Github")?.link;

// "Enter the room" from the Come inside block, through the black curtain.
export const enterRoomFromPage = (options) =>
  withCurtain(() => useBootStore.getState().enterRoom(), options);

// The career path's stops: one per workplace, latest start first. Roles held back
// to back at the same place share a stop (Its Possible Tech: internship, then
// the full-time role), labelled with the years it spans ("2025 — 2026").
export const groupTimelineByPlace = (timeline) => {
  const years = (period) => period.match(/\d{4}/g)?.map(Number) ?? [];
  const latestFirst = [...timeline].sort(
    (a, b) => Math.min(...years(b.period)) - Math.min(...years(a.period)) || b.id - a.id,
  );

  const stops = [];
  latestFirst.forEach((entry) => {
    const place = entry.place.split(" — ")[0];
    const last = stops[stops.length - 1];
    const role = { id: entry.id, title: entry.title, period: entry.period.replace(" — ", " – ") };
    if (last?.place === place) last.roles.push(role);
    else stops.push({ place, roles: [role], span: [] });
    stops[stops.length - 1].span.push(...years(entry.period));
  });

  return stops.map(({ place, roles, span }) => {
    const from = Math.min(...span);
    const to = Math.max(...span);
    return { place, roles, years: from === to ? `${from}` : `${from} — ${to}` };
  });
};

const normalise = (name) => {
  let n = name.toLowerCase().trim();
  n = n.replace(/\.js$/, "");
  if (n !== "css") n = n.replace(/\s+css$/, "");
  return n.trim();
};

// techStack grouped by category, each item with the icon of the matching
// skillsOrbit item when there is one (name-only chip otherwise).
export const stackGroups = (techStack, skillsOrbit) => {
  const icons = new Map();
  skillsOrbit.forEach(({ items }) =>
    items.forEach((s) => icons.set(normalise(s.name), s.icon)),
  );
  return techStack.map(({ category, items }) => ({
    category,
    chips: items.map((name) => ({ name, icon: icons.get(normalise(name)) ?? null })),
  }));
};
