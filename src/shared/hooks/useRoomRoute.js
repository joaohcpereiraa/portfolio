import { useEffect } from "react";
import useBootStore, { phaseFromHash } from "#shared/store/boot";
import { onCurtainIdle, withCurtain } from "#shared/utils/curtain";

// The phases the URL hash controls; others (entering, booting, desktop)
// ignore history changes.
const ROUTED = ["home", "landing"];

// Does the URL disagree with what's on screen?
const outOfSync = () => {
  const { phase } = useBootStore.getState();
  return ROUTED.includes(phase) && phaseFromHash(window.location.hash) !== phase;
};

// Read the URL when the swap actually runs (not when the event fired), so a
// quick Back-then-Forward settles on wherever the URL ended up.
const syncFromUrl = () => {
  if (!outOfSync()) return;
  const { enterRoom, goHome } = useBootStore.getState();
  if (phaseFromHash(window.location.hash) === "landing") enterRoom({ push: false });
  else goHome({ push: false });
};

// Keeps the phase and the URL hash (#room or none) in sync when the
// visitor uses the browser's Back/Forward. A history change that lands
// mid-fade is replayed once the curtain is idle.
const useRoomRoute = () => {
  useEffect(() => {
    const onChange = () => {
      if (outOfSync()) withCurtain(syncFromUrl);
    };

    window.addEventListener("popstate", onChange);
    const stopIdle = onCurtainIdle(onChange);
    return () => {
      window.removeEventListener("popstate", onChange);
      stopIdle();
    };
  }, []);
};

// The room's "← Back": pop our own #room entry when we pushed it (so Forward
// still works); otherwise (opened from a #room link) go home in place.
export const leaveRoom = () => {
  if (history.state?.room) {
    history.back();
  } else {
    withCurtain(() => useBootStore.getState().goHome());
  }
};

export default useRoomRoute;
