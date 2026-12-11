import { create } from "zustand";

// Phases of the intro experience:
//   home     → the recruiter landing page (src/landing), the default entry
//   landing  → the 3D bedroom, at #room (src/bedroom)
//   entering → camera zoom-into-screen transition (laptop clicked)
//   booting  → black screen with Apple logo + loading bar
//   desktop  → the actual macOS desktop (src/macos)
// Moving between home and the room goes through withCurtain
// (shared/utils/curtain.js); Back/Forward are synced by useRoomRoute.
const ENTERED_KEY = "portfolio:entered";
export const ROOM_HASH = "#room";
// The landing page intro plays once per session (landing/hooks/useIntro.js).
export const INTRO_KEY = "portfolio:intro-played";

const hasEntered =
  typeof sessionStorage !== "undefined" &&
  sessionStorage.getItem(ENTERED_KEY) === "true";

const markEntered = () => {
  try {
    sessionStorage.setItem(ENTERED_KEY, "true");
  } catch {
    // ignore (private mode / storage disabled)
  }
};

const clearEntered = () => {
  try {
    sessionStorage.removeItem(ENTERED_KEY);
  } catch {
    // ignore (private mode / storage disabled)
  }
};

// Coming back to the page from the room or the desktop never plays the intro.
const skipIntro = () => {
  try {
    sessionStorage.setItem(INTRO_KEY, "true");
  } catch {
    // ignore (private mode / storage disabled)
  }
};

const clearHash = () => {
  if (window.location.hash) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
};

// The pages reachable by URL: home (no hash) and the room (#room).
export const phaseFromHash = (hash) => (hash === ROOM_HASH ? "landing" : "home");

// Reaching the desktop wins over the hash, so a refresh there stays put.
const initialPhase = () => {
  if (hasEntered) return "desktop";
  return phaseFromHash(typeof window !== "undefined" ? window.location.hash : "");
};

const useBootStore = create((set) => ({
  phase: initialPhase(),

  enterRoom: ({ push = true } = {}) => {
    if (push) history.pushState({ room: true }, "", ROOM_HASH);
    set({ phase: "landing" });
  },

  goHome: ({ push = true } = {}) => {
    if (push) clearHash();
    skipIntro();
    set({ phase: "home" });
  },

  enter: () => set({ phase: "entering" }),
  boot: () => set({ phase: "booting" }),

  finish: () => {
    markEntered();
    set({ phase: "desktop" });
  },

  // Shut down: forget the session and return to the landing page.
  powerOff: () => {
    clearEntered();
    clearHash();
    skipIntro();
    set({ phase: "home" });
  },
}));

export default useBootStore;
