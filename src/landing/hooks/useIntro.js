import { useEffect, useState } from "react";
import { INTRO_KEY } from "#shared/store/boot";

// The hero intro (load bar, monogram dim, content rise) plays once per
// session, on the first visit to the page, and never under reduced motion.
// While it plays the page can't scroll (see `#front.intro` in landing.css).
const INTRO_MS = 2200;

const shouldPlay = () => {
  try {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
    if (sessionStorage.getItem(INTRO_KEY) === "true") return false;
    sessionStorage.setItem(INTRO_KEY, "true");
    return true;
  } catch {
    return false;
  }
};

const useIntro = () => {
  const [playing, setPlaying] = useState(shouldPlay);

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => setPlaying(false), INTRO_MS);
    return () => clearTimeout(id);
  }, [playing]);

  return { playing };
};

export default useIntro;
