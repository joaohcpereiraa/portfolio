import { ArrowUpRight } from "lucide-react";
import { landingProjects } from "#constants";
import { assetUrl } from "#shared/utils/assetUrl";

// Selected work: one large card per project, split on a diagonal (text on
// one side, the screenshot filling the other).
// Cards are sticky, each pinning 8px lower than the last, so they stack on
// top of each other as you scroll.
const Work = () => (
  <section id="work" className="home-work">
    <header className="home-section-head" data-reveal-up>
      <h2 className="home-title">Selected Work</h2>
      <p>A few things I&apos;ve built, end to end.</p>
    </header>

    <div className="home-cards">
      {landingProjects.map((p, i) => (
        <article
          key={p.id}
          className={`home-card ${i % 2 === 1 ? "flip" : ""}`}
          style={{ "--i": i }}
        >
          <div className="home-card-text">
            <p className="home-card-index">
              {String(i + 1).padStart(2, "0")} / {String(landingProjects.length).padStart(2, "0")}
            </p>
            <h3>{p.name}</h3>
            <p>{p.summary}</p>
            <ul className="home-chips small">
              {p.stack.map((t) => (
                <li key={t.name}>
                  {t.icon && <img src={t.icon} alt="" />}
                  {t.name}
                </li>
              ))}
            </ul>
            {p.link && (
              <a className="home-btn ghost" href={assetUrl(p.link)} target="_blank" rel="noreferrer">
                {p.linkLabel || "View"} <ArrowUpRight size={16} />
              </a>
            )}
          </div>

          {/* Diagonal split: the screenshot, cut on a slant, with a thin pink
              edge along the cut (the media's ::before). */}
          <div className="home-card-media">
            <div className="home-card-panel">
              {p.image ? (
                <img src={p.image} alt={p.name} style={{ objectPosition: p.imagePosition }} />
              ) : (
                <span className="home-card-placeholder">{p.name}</span>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default Work;
