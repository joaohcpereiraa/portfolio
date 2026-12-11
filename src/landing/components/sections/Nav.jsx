import { useEffect, useState } from "react";
import { cvUrl } from "#constants";

// Every section of the page, by its element id.
const LINKS = [
  { id: "top", label: "Home" },
  { id: "about", label: "About" },
  { id: "stack", label: "Stack" },
  { id: "work", label: "Work" },
  { id: "come-inside", label: "Room", phone: false }, // the door is hidden on phones
];

// The floating pill of links at the top of the page. Each link scrolls to its
// section; the one you're reading (the last whose top has passed 40% down the
// screen) is highlighted.
const Nav = ({ scrollerRef }) => {
  const [active, setActive] = useState("top");

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const line = scroller.getBoundingClientRect().top + scroller.clientHeight * 0.4;
      let current = LINKS[0].id;
      LINKS.forEach(({ id }) => {
        const el = scroller.querySelector(`#${id}`);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      });
      // At the very bottom, the last section counts even if it's short.
      if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4) {
        current = LINKS[LINKS.length - 1].id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [scrollerRef]);

  const go = (id) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    if (id === "top") scroller.scrollTo({ top: 0, behavior: "smooth" });
    else scroller.querySelector(`#${id}`)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="home-nav">
      <nav className="home-nav-links">
        {LINKS.map(({ id, label, phone }) => (
          <button
            key={id}
            type="button"
            className={`${active === id ? "active" : ""} ${phone === false ? "no-phone" : ""}`}
            aria-current={active === id ? "true" : undefined}
            onClick={() => go(id)}
          >
            {label}
          </button>
        ))}
        <a href={cvUrl} target="_blank" rel="noreferrer">
          CV
        </a>
      </nav>
    </header>
  );
};

export default Nav;
