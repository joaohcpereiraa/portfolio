import { aboutCard, careerTimeline, cvUrl, placeLogos } from "#constants";
import { assetUrl } from "#shared/utils/assetUrl";
import { groupTimelineByPlace } from "../../data/content";

// Two separate paths, each with its own line and colours: work, then
// education. Gradient stops run top to bottom along each line.
const paths = [
  {
    id: "experience",
    label: "Experience",
    colors: ["#b9f2c8", "#d0bcff"],
    stops: groupTimelineByPlace(careerTimeline.filter((e) => e.type !== "education")),
  },
  {
    id: "education",
    label: "Education",
    colors: ["#d0bcff", "#ffd8e4"],
    stops: groupTimelineByPlace(careerTimeline.filter((e) => e.type === "education")),
  },
].filter((path) => path.stops.length);

// Pinned serif summary on the left; photo and the career path
// drawing itself on the right as you scroll.
const About = () => (
  <section id="about" className="home-about">
    <div className="home-about-text" data-reveal-up>
      <h2 className="home-title">About</h2>
      <p>
        <span className="drop-cap" aria-hidden="true">
          {aboutCard.summary[0]}
        </span>
        <span className="sr-only">{aboutCard.summary[0]}</span>
        {aboutCard.summary.slice(1)}
      </p>
      <a className="home-btn ghost" href={cvUrl} target="_blank" rel="noreferrer">
        Download CV
      </a>
    </div>

    <div className="home-about-side">
      <div className="home-photo" data-reveal-up>
        <img src={assetUrl("/images/joao.png")} alt="João Pereira" />
      </div>

      {/* The paths: each an SVG line that weaves between its stops and draws
          itself as you scroll (hooks/useTimelinePath.js); each stop lights up
          when its line reaches it. */}
      {paths.map(({ id, label, colors, stops }) => (
        <section key={id} className={`path-section ${id}`}>
          <h3 className="path-heading" data-reveal-up>
            {label}
          </h3>
          <ol className="home-path">
            <svg className="home-path-svg" aria-hidden="true">
              <defs>
                {/* In page units (the hook sets y2 to the line's height): a straight
                    line has a zero-width box, which a box-relative gradient can't paint. */}
                <linearGradient
                  id={`home-path-grad-${id}`}
                  gradientUnits="userSpaceOnUse"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={colors[0]} />
                  <stop offset="100%" stopColor={colors[1]} />
                </linearGradient>
              </defs>
              <path className="home-path-track" />
              <path className="home-path-line" stroke={`url(#home-path-grad-${id})`} />
              <circle className="home-path-head" r="5" />
            </svg>

            {stops.map(({ place, roles, years }, i) => (
              <li key={place + years} className={`path-stop ${i % 2 ? "right" : "left"}`}>
                <span className="path-dot" />
                <div className="path-body">
                  <span className="home-timeline-year">{years}</span>
                  <div className="home-timeline-item">
                    {placeLogos[place] ? (
                      <img src={placeLogos[place]} alt="" />
                    ) : (
                      <span className="home-timeline-logo-fallback">{place[0]}</span>
                    )}
                    <strong>{place}</strong>
                  </div>
                  <ul className="path-roles">
                    {roles.map((role) => (
                      <li key={role.id}>
                        <span className="path-role">{role.title}</span>
                        <span className="path-period">{role.period}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  </section>
);

export default About;
