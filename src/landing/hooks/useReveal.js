import { useEffect } from "react";

// Scroll reveals of the landing page, inside its own scroller: [data-reveal-up]
// blocks get `is-in` once, when 15% of them is
// visible (the CSS transitions do the fade-up).
const useReveal = (rootRef) => {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const scroller = root.querySelector(".home-scroller");
    const targets = root.querySelectorAll("[data-reveal-up]");

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-in"));
    }

    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          reveal.unobserve(entry.target);
        });
      },
      { root: scroller, threshold: 0.15 },
    );
    if (!reduced) targets.forEach((el) => reveal.observe(el));

    return () => reveal.disconnect();
  }, [rootRef]);
};

export default useReveal;
