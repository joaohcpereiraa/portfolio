import App from "./macos/App";
import useBootStore from "./shared/store/boot";
import useRoomRoute from "./shared/hooks/useRoomRoute";
import Landing from "./landing/Landing";
import Bedroom from "./bedroom/Bedroom";
import BootScreen from "./macos/BootScreen";

const Experience = () => {
  const phase = useBootStore((s) => s.phase);

  useRoomRoute();

  return (
    <>
      {phase === "home" && <Landing />}
      {(phase === "landing" || phase === "entering") && <Bedroom />}
      {phase === "booting" && <BootScreen />}
      {phase === "desktop" && <App />}

      {/* Black fade between the landing page and the room (shared/utils/curtain.js). */}
      <div id="curtain" />
    </>
  );
};

export default Experience;
