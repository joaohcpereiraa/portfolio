import gsap from "gsap";

// The one black fade used for every move between the landing page and the
// room: fade #curtain in, swap what's underneath, fade it back out. Requests
// made while a curtain is running are refused (double clicks); listeners
// registered with onCurtainIdle run when it finishes, so a Back/Forward that
// arrived mid-fade can be replayed (see useRoomRoute).
let running = false;
const idleListeners = new Set();

const reducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export const onCurtainIdle = (fn) => {
  idleListeners.add(fn);
  return () => idleListeners.delete(fn);
};

// fromBlack: the screen is already dark (the landing door grew to fill it),
// so skip the fade-in and give the room a moment to render before revealing.
export const withCurtain = (change, { fromBlack = false } = {}) => {
  if (running) return false;

  if (reducedMotion()) {
    change();
    return true;
  }

  running = true;
  const tl = gsap.timeline({
    onComplete: () => {
      running = false;
      idleListeners.forEach((fn) => fn());
    },
  });
  if (fromBlack) tl.set("#curtain", { opacity: 1 });
  else tl.to("#curtain", { opacity: 1, duration: 0.6, ease: "power2.in" });
  tl.add(change).to(
    "#curtain",
    { opacity: 0, duration: fromBlack ? 1 : 0.8, ease: "power2.out" },
    fromBlack ? "+=0.5" : "+=0.1",
  );
  return true;
};
