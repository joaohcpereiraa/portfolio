import { useRef } from "react";
import useIntro from "./hooks/useIntro";
import useReveal from "./hooks/useReveal";
import useHeroParallax from "./hooks/useHeroParallax";
import useTimelinePath from "./hooks/useTimelinePath";
import Nav from "./components/sections/Nav";
import Hero from "./components/sections/Hero";
import About from "./components/sections/About";
import Stack from "./components/sections/Stack";
import Work from "./components/sections/Work";
import ComeInside from "./components/sections/ComeInside";
import Footer from "./components/sections/Footer";
import "./landing.css";

// The recruiter landing page: the first thing every visitor sees. The basics
// (who, what, where, projects, contact, CV) in one scrolling page, with the
// 3D room one click away ("Enter the room").
const Landing = () => {
  const rootRef = useRef(null);
  const scrollerRef = useRef(null);
  const { playing } = useIntro();

  useReveal(rootRef);
  useHeroParallax(rootRef);
  useTimelinePath(rootRef);

  return (
    <div id="front" ref={rootRef} className={playing ? "intro" : ""}>
      <div className="home-scroller" ref={scrollerRef}>
        <Nav scrollerRef={scrollerRef} />
        <Hero />
        {/* not <main>: index.css gives <main> a fixed viewport height (macOS desktop) */}
        <div className="home-main">
          <About />
          <Stack />
          <Work />
          <ComeInside />
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default Landing;
