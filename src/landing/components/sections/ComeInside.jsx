import { useRef, useState } from "react";
import gsap from "gsap";
import { enterRoomFromPage } from "../../data/content";

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// The way into the 3D room, at the end of the page (hidden on phones): a door
// like the one in the room, light leaking from under it. Hovering cracks it
// open on the dark room's glow. Clicking swings it wide, then the dark
// doorway grows to fill the screen; the room renders behind the black and
// fades in.
const ComeInside = () => {
  const roomRef = useRef(null);
  const zoomRef = useRef(null);
  const [opening, setOpening] = useState(false);

  const open = () => {
    if (opening) return;
    if (reducedMotion()) {
      enterRoomFromPage();
      return;
    }
    setOpening(true);

    // Grow from exactly where the doorway sits.
    const from = roomRef.current.getBoundingClientRect();
    gsap
      .timeline({ delay: 0.35, onComplete: () => enterRoomFromPage({ fromBlack: true }) })
      .set(zoomRef.current, {
        display: "block",
        left: from.left,
        top: from.top,
        width: from.width,
        height: from.height,
      })
      .to(zoomRef.current, {
        left: 0,
        top: 0,
        width: window.innerWidth,
        height: window.innerHeight,
        duration: 0.9,
        ease: "power3.inOut",
      });
  };

  return (
    <section id="come-inside" className="home-inside" data-reveal-up>
      <h2 className="home-title">Come inside</h2>

      <div className={`door-scene ${opening ? "opening" : ""}`}>
        <button type="button" className="door" onClick={open} aria-label="Open the door and enter the room">
          {/* The dark room behind the door, its LED strip glowing */}
          <span className="door-room" ref={roomRef} />

          <span className="door-leaf">
            <span className="door-panel" />
            <span className="door-panel" />
            <span className="door-sign">
              <span className="door-sign-moon" />
              <span>
                <strong>Coding…</strong>
                <small>do not disturb</small>
              </span>
            </span>
            <span className="door-handle" />
          </span>

          <span className="door-glow" />
        </button>
        <span className="door-floor-light" />
      </div>

      {/* The doorway, grown to full screen on click */}
      <span ref={zoomRef} className="door-zoom" aria-hidden="true" />
    </section>
  );
};

export default ComeInside;
