import { profile } from "#constants";
import { TAGLINE, emailHref, linkedInHref } from "../../data/content";

// Full-viewport hero: drifting grid, the JP monogram behind the giant name,
// the tagline and the two calls to action. The intro keyframes run while
// #front has the `intro` class (see landing.css).
const Hero = () => (
  <section id="top" className="home-hero">
    <div className="home-loadbar" aria-hidden="true" />
    <span className="home-monogram" aria-hidden="true">
      JP
    </span>

    <div className="home-hero-content">
      <h1 className="home-bigname">{profile.name}</h1>
      <p className="home-lede">{TAGLINE}</p>

      <div className="home-hero-actions">
        <a className="home-btn primary" href={emailHref}>
          Get in touch →
        </a>
        <a className="home-btn ghost" href={linkedInHref} target="_blank" rel="noreferrer">
          Connect on LinkedIn ↗
        </a>
      </div>
    </div>
  </section>
);

export default Hero;
