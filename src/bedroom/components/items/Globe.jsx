import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { geoInterpolate } from "d3-geo";
import * as THREE from "three";
import useBedroomStore from "../../store/useBedroomStore";
import { HOME, ROUTE, drawGlobeTexture } from "../../data/travel";

const R = 0.16; // globe radius
const STAND = 0.08; // stem height, plank top to the bottom of the ring
const CENTRE_Y = STAND + R + 0.02; // globe centre above the plank
const TILT = THREE.MathUtils.degToRad(23.4); // Earth's axial tilt
const SPIN = 0.15; // idle turn, radians per second

const BRASS = { color: "#b8955a", metalness: 0.8, roughness: 0.3 };
const WOOD = { color: "#3a2a22", roughness: 0.7 };
const PIN = "#d0bcff";
const HOME_PIN = "#b9f2c8";
const TRAIL = "#ffd8e4";

// [longitude, latitude] → a point on the sphere, matching how three.js wraps
// an equirectangular texture (longitude 0 on +x, east towards -z).
const toVec = ([lon, lat], r = R) => {
  const l = THREE.MathUtils.degToRad(lon);
  const p = THREE.MathUtils.degToRad(lat);
  return new THREE.Vector3(Math.cos(l) * Math.cos(p) * r, Math.sin(p) * r, -Math.sin(l) * Math.cos(p) * r);
};

// The spin that brings a longitude round to face the room (local +z).
const faceLon = (lon) => -Math.PI / 2 - THREE.MathUtils.degToRad(lon);

// Shortest way round from one angle to another.
const wrapDelta = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

// Each leg of the route as a great-circle arc lifted off the surface.
const SAMPLES = 32;
const ARCS = ROUTE.slice(1).map((stop, i) => {
  const between = geoInterpolate(ROUTE[i].at, stop.at);
  return Array.from({ length: SAMPLES + 1 }, (_, s) => {
    const t = s / SAMPLES;
    return toVec(between(t), R * (1.006 + Math.sin(Math.PI * t) * 0.06));
  });
});

// A desk globe on the top shelf plank (in place of the old framed world map):
// every country visited is tinted lilac with a pin (home in mint), the route
// between them drawn in pink. It turns slowly on its tilted axle; clicking
// it opens the animated trip (ui/globe/GlobeView) and swings it round to
// Portugal behind that. Local +z faces the room, y 0 = plank top.
const Globe = () => {
  const spinRef = useRef(null);

  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(drawGlobeTexture());
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);

  useFrame((_, dt) => {
    const spin = spinRef.current;
    if (!spin) return;
    const step = Math.min(dt, 0.1);
    if (useBedroomStore.getState().focused === "map") {
      spin.rotation.y += wrapDelta(spin.rotation.y, faceLon(HOME.at[0])) * (1 - Math.exp(-step * 3));
    } else {
      spin.rotation.y += SPIN * step;
    }
  });

  return (
    <group>
      {/* Turned wooden base + brass stem */}
      <mesh position={[0, 0.012, 0]}>
        <cylinderGeometry args={[0.085, 0.1, 0.026, 32]} />
        <meshStandardMaterial {...WOOD} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 0.016, 24]} />
        <meshStandardMaterial {...WOOD} />
      </mesh>
      <mesh position={[0, STAND / 2 + 0.02, 0]}>
        <cylinderGeometry args={[0.006, 0.009, STAND, 12]} />
        <meshStandardMaterial {...BRASS} />
      </mesh>

      <group position={[0, CENTRE_Y, 0]} rotation={[0, 0, TILT]}>
        {/* Meridian half-ring from pole to pole, round the back */}
        <mesh rotation={[0, -Math.PI / 2, Math.PI / 2]}>
          <torusGeometry args={[R + 0.014, 0.004, 8, 48, Math.PI]} />
          <meshStandardMaterial {...BRASS} />
        </mesh>
        {/* Axle caps */}
        {[1, -1].map((s) => (
          <mesh key={s} position={[0, s * (R + 0.008), 0]}>
            <cylinderGeometry args={[0.004, 0.004, 0.022, 10]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
        ))}

        <group ref={spinRef}>
          <mesh>
            <sphereGeometry args={[R, 64, 48]} />
            <meshStandardMaterial map={texture} roughness={0.45} metalness={0.05} />
          </mesh>

          {ARCS.map((points, i) => (
            <Line key={i} points={points} color={TRAIL} lineWidth={1.5} transparent opacity={0.7} />
          ))}

          {ROUTE.map((stop) => (
            <mesh key={stop.name} position={toVec(stop.at, R * 1.008)}>
              <sphereGeometry args={[R * (stop.home ? 0.026 : 0.018), 12, 10]} />
              <meshStandardMaterial
                color={stop.home ? HOME_PIN : PIN}
                emissive={stop.home ? HOME_PIN : PIN}
                emissiveIntensity={0.7}
                roughness={0.3}
              />
            </mesh>
          ))}

        </group>
      </group>

      <pointLight position={[0, CENTRE_Y + 0.15, 0.3]} intensity={0.9} distance={1.2} decay={1.6} color="#ffcf99" />
      <pointLight position={[0.15, CENTRE_Y - 0.05, 0.35]} intensity={0.35} distance={1} color="#b9a8ff" />
    </group>
  );
};

export default Globe;
