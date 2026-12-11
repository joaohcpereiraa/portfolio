import { skillsOrbit, techStack } from "#constants";
import { stackGroups } from "../../data/content";

const groups = stackGroups(techStack, skillsOrbit);

// Where each category sits in the bento grid (grid-template-areas in
// landing.css); a category not listed here just flows into the next cell.
const AREAS = {
  Frontend: "fe",
  Backend: "be",
  Database: "db",
  Styling: "st",
  "Dev Tools": "dt",
  "Cloud And Deployment": "cl",
};

// Tile sizes: "big" (2×2: tools as large logo tiles), "wide" (2×1: tools in
// a roomy grid); the rest are small tiles with compact chips.
const SIZES = { Frontend: "big", Backend: "wide", "Dev Tools": "wide" };

// A soft mint spotlight follows the pointer across a tile (--x, --y).
const trackPointer = (e) => {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
};

// What João works with, as a bento grid: one tile per category, the bigger
// stacks on the bigger tiles. Tiles fade up one after another on arrival.
const Stack = () => (
  <section id="stack" className="home-stack">
    <header className="home-section-head" data-reveal-up>
      <h2 className="home-title">Stack</h2>
      <p>The tools I reach for, from the database to the browser.</p>
    </header>

    <ul className="bento">
      {groups.map(({ category, chips }, i) => (
        <li
          key={category}
          className={`bento-tile ${SIZES[category] ?? ""}`}
          style={{ gridArea: AREAS[category], "--i": i }}
          data-reveal-up
          onPointerMove={trackPointer}
        >
          <div className="bento-head">
            <h3>{category.replace(" And ", " & ")}</h3>
            <span>{String(chips.length).padStart(2, "0")}</span>
          </div>

          <ul className="bento-tools">
            {chips.map((chip) => (
              <li key={chip.name}>
                <span className="bento-icon">
                  {chip.icon ? <img src={chip.icon} alt="" /> : chip.name[0]}
                </span>
                {chip.name}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  </section>
);

export default Stack;
