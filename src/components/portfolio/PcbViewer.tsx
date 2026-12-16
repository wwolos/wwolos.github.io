import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from "react";
import * as THREE from "three";

import { labels, type PcbPartId, type PcbPartInfo } from "@/data/portfolio";

// Procedural sample board. Replace <SampleBoard /> with a loaded model once a real export exists.
const BOARD_W = 6;
const BOARD_D = 4;
const BOARD_T = 0.12;
const TOP = BOARD_T / 2;
const HOLES: [number, number][] = [
  [-2.65, -1.65],
  [2.65, -1.65],
  [-2.65, 1.65],
  [2.65, 1.65],
];

const COLORS = {
  mask: "#1f5a43",
  trace: "#2c7557",
  copper: "#c98a4b",
  gold: "#d9b25a",
  chip: "#1c1d20",
  metal: "#c9ccd1",
  passive: "#b79b78",
  plastic: "#26282c",
};

// [x1, z1, x2, z2]
const TRACES: [number, number, number, number][] = [
  [-0.75, 0.0, 0.2, 0.0],
  [0.2, 0.0, 0.6, -0.4],
  [-0.75, 0.2, 0.3, 0.2],
  [0.3, 0.2, 0.6, 0.5],
  [-0.75, 0.4, 1.0, 0.4],
  [1.0, 0.4, 1.4, 0.0],
  [-1.2, -0.25, -1.2, -1.25],
  [-1.4, -0.25, -1.4, -0.8],
  [-1.4, -0.8, -1.7, -1.1],
  [-1.7, -1.1, -2.5, -1.1],
  [-1.65, 0.3, -2.2, 0.3],
  [-2.2, 0.3, -2.5, 0.6],
  [-1.0, 0.65, -1.0, 1.2],
  [-1.0, 1.2, -0.6, 1.5],
  [-0.6, 1.5, 0.6, 1.5],
];

const PASSIVES: [number, number, number][] = [
  [-2.1, 0.75, 0],
  [-2.1, 1.0, 0],
  [-1.8, -0.55, Math.PI / 2],
  [-0.45, -0.6, 0],
  [-0.45, -0.85, 0],
  [-0.1, 1.05, Math.PI / 2],
  [0.15, 1.05, Math.PI / 2],
  [2.65, -0.5, Math.PI / 2],
  [2.65, 0.6, Math.PI / 2],
  [0.1, -1.55, 0],
];

const FETS: [number, number][] = [
  [0.75, -0.55],
  [1.5, -0.55],
  [2.25, -0.55],
  [0.75, 0.6],
  [1.5, 0.6],
  [2.25, 0.6],
];

function Board() {
  const geometry = useMemo(() => {
    const w = BOARD_W / 2;
    const d = BOARD_D / 2;
    const r = 0.25;
    const shape = new THREE.Shape();
    shape.moveTo(-w + r, -d);
    shape.lineTo(w - r, -d);
    shape.quadraticCurveTo(w, -d, w, -d + r);
    shape.lineTo(w, d - r);
    shape.quadraticCurveTo(w, d, w - r, d);
    shape.lineTo(-w + r, d);
    shape.quadraticCurveTo(-w, d, -w, d - r);
    shape.lineTo(-w, -d + r);
    shape.quadraticCurveTo(-w, -d, -w + r, -d);
    for (const [x, z] of HOLES) {
      const hole = new THREE.Path();
      hole.absarc(x, z, 0.11, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: BOARD_T, bevelEnabled: false, curveSegments: 24 });
    geo.translate(0, 0, -BOARD_T / 2);
    return geo;
  }, []);

  return (
    <mesh geometry={geometry} rotation-x={-Math.PI / 2}>
      <meshStandardMaterial color={COLORS.mask} roughness={0.42} metalness={0.15} />
    </mesh>
  );
}

function Traces() {
  return (
    <group position-y={TOP + 0.002}>
      {TRACES.map(([x1, z1, x2, z2], i) => {
        const dx = x2 - x1;
        const dz = z2 - z1;
        return (
          <mesh key={i} position={[(x1 + x2) / 2, 0, (z1 + z2) / 2]} rotation-y={-Math.atan2(dz, dx)}>
            <boxGeometry args={[Math.hypot(dx, dz) + 0.05, 0.004, 0.05]} />
            <meshStandardMaterial color={COLORS.trace} roughness={0.4} metalness={0.2} />
          </mesh>
        );
      })}
      {HOLES.map(([x, z], i) => (
        <mesh key={`ring-${i}`} position={[x, 0.002, z]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.11, 0.2, 32]} />
          <meshStandardMaterial color={COLORS.gold} roughness={0.3} metalness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

const HIGHLIGHT = new THREE.Color("#e0a15c");

interface PartProps {
  id: PcbPartId;
  active: PcbPartId | null;
  onHover: (id: PcbPartId | null) => void;
  children: ReactNode;
}

/** A hoverable group: glows while active and reports hover to the viewer. */
function Part({ id, active, onHover, children }: PartProps) {
  const group = useRef<THREE.Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  const isActive = active === id;

  useEffect(() => {
    group.current?.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const material = object.material;
      if (!(material instanceof THREE.MeshStandardMaterial)) return;
      const base = (object.userData["baseEmissive"] ??= {
        color: material.emissive.clone(),
        intensity: material.emissiveIntensity,
      }) as { color: THREE.Color; intensity: number };
      material.emissive.copy(isActive ? HIGHLIGHT : base.color);
      material.emissiveIntensity = isActive ? 0.45 : base.intensity;
    });
    invalidate();
  }, [isActive, invalidate]);

  const enter = (event: ThreeEvent<PointerEvent> | ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onHover(id);
  };

  return (
    <group
      ref={group}
      onPointerOver={enter}
      onClick={enter}
      onPointerOut={(event) => {
        event.stopPropagation();
        onHover(null);
      }}
    >
      {children}
    </group>
  );
}

function Mcu({ x, z }: { x: number; z: number }) {
  const size = 0.9;
  const pins = [];
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < 8; i++) {
      const offset = -0.35 + i * 0.1;
      const edge = size / 2 + 0.04;
      const horizontal = side < 2;
      const sign = side % 2 === 0 ? 1 : -1;
      pins.push(
        <mesh
          key={`${side}-${i}`}
          position={horizontal ? [offset, 0.02, sign * edge] : [sign * edge, 0.02, offset]}
        >
          <boxGeometry args={horizontal ? [0.045, 0.03, 0.12] : [0.12, 0.03, 0.045]} />
          <meshStandardMaterial color={COLORS.metal} roughness={0.3} metalness={0.9} />
        </mesh>,
      );
    }
  }
  return (
    <group position={[x, TOP, z]}>
      <mesh position-y={0.06}>
        <boxGeometry args={[size, 0.1, size]} />
        <meshStandardMaterial color={COLORS.chip} roughness={0.6} />
      </mesh>
      <mesh position={[-0.32, 0.111, 0.32]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.04, 16]} />
        <meshStandardMaterial color="#6b6e75" />
      </mesh>
      {pins}
    </group>
  );
}

function Components({ active, onHover }: Pick<PartProps, "active" | "onHover">) {
  const part = { active, onHover };
  return (
    <group>
      <Part id="mcu" {...part}>
        <Mcu x={-1.2} z={0.2} />
      </Part>

      {/* Power transistors */}
      <Part id="drivers" {...part}>
        {FETS.map(([x, z], i) => (
          <group key={i} position={[x, TOP, z]}>
            <mesh position={[0, 0.02, -0.1]}>
              <boxGeometry args={[0.46, 0.04, 0.62]} />
              <meshStandardMaterial color={COLORS.metal} roughness={0.35} metalness={0.9} />
            </mesh>
            <mesh position={[0, 0.08, 0.05]}>
              <boxGeometry args={[0.44, 0.13, 0.42]} />
              <meshStandardMaterial color={COLORS.chip} roughness={0.6} />
            </mesh>
          </group>
        ))}
      </Part>

      {/* Bulk capacitors */}
      <Part id="capacitors" {...part}>
        {[0.95, 1.85].map((x) => (
          <group key={x} position={[x, TOP, -1.4]}>
            <mesh position-y={0.35}>
              <cylinderGeometry args={[0.32, 0.32, 0.7, 32]} />
              <meshStandardMaterial color="#2b2f3a" roughness={0.5} metalness={0.3} />
            </mesh>
            <mesh position-y={0.705}>
              <cylinderGeometry args={[0.3, 0.3, 0.01, 32]} />
              <meshStandardMaterial color={COLORS.metal} roughness={0.3} metalness={0.9} />
            </mesh>
          </group>
        ))}
      </Part>

      {/* Motor terminal block */}
      <Part id="terminal" {...part}>
        <group position={[1.5, TOP, 1.5]}>
          <mesh position-y={0.22}>
            <boxGeometry args={[1.7, 0.44, 0.55]} />
            <meshStandardMaterial color="#2f6b4f" roughness={0.7} />
          </mesh>
          {[-0.55, 0, 0.55].map((x) => (
            <mesh key={x} position={[x, 0.445, 0]}>
              <cylinderGeometry args={[0.13, 0.13, 0.02, 24]} />
              <meshStandardMaterial color={COLORS.metal} roughness={0.3} metalness={0.9} />
            </mesh>
          ))}
        </group>
      </Part>

      {/* USB-C */}
      <Part id="usb" {...part}>
        <mesh position={[-2.78, TOP + 0.09, -0.4]}>
          <boxGeometry args={[0.5, 0.18, 0.55]} />
          <meshStandardMaterial color={COLORS.metal} roughness={0.3} metalness={0.95} />
        </mesh>
      </Part>

      {/* Pin header */}
      <Part id="header" {...part}>
        <group position={[-1.2, TOP, -1.5]}>
          <mesh position-y={0.075}>
            <boxGeometry args={[1.3, 0.15, 0.5]} />
            <meshStandardMaterial color={COLORS.plastic} roughness={0.7} />
          </mesh>
          {[0, 1, 2, 3, 4].flatMap((i) =>
            [-0.125, 0.125].map((z) => (
              <mesh key={`${i}-${z}`} position={[-0.5 + i * 0.25, 0.3, z]}>
                <boxGeometry args={[0.05, 0.36, 0.05]} />
                <meshStandardMaterial color={COLORS.gold} roughness={0.3} metalness={0.95} />
              </mesh>
            )),
          )}
        </group>
      </Part>

      {/* Crystal */}
      <Part id="crystal" {...part}>
        <mesh position={[-1.9, TOP + 0.05, -0.2]} rotation-y={Math.PI / 2}>
          <boxGeometry args={[0.4, 0.1, 0.16]} />
          <meshStandardMaterial color={COLORS.metal} roughness={0.3} metalness={0.9} />
        </mesh>
      </Part>

      {/* Small passives */}
      {PASSIVES.map(([x, z, rot], i) => (
        <group key={i} position={[x, TOP + 0.035, z]} rotation-y={rot}>
          <mesh>
            <boxGeometry args={[0.16, 0.07, 0.09]} />
            <meshStandardMaterial color={i % 3 === 0 ? COLORS.chip : COLORS.passive} roughness={0.6} />
          </mesh>
          {[-0.07, 0.07].map((dx) => (
            <mesh key={dx} position-x={dx}>
              <boxGeometry args={[0.035, 0.074, 0.094]} />
              <meshStandardMaterial color={COLORS.metal} roughness={0.3} metalness={0.9} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Status LED */}
      <Part id="led" {...part}>
        <mesh position={[-2.6, TOP + 0.03, 0.9]}>
          <boxGeometry args={[0.14, 0.06, 0.08]} />
          <meshStandardMaterial color="#d6f5c6" emissive="#7ddc5a" emissiveIntensity={0.8} />
        </mesh>
      </Part>
    </group>
  );
}

const MIN_DISTANCE = 4.5;
const MAX_DISTANCE = 14;

interface PcbViewerProps {
  label: string;
  parts: Record<PcbPartId, PcbPartInfo>;
}

export default function PcbViewer({ label, parts }: PcbViewerProps) {
  const [active, setActive] = useState<PcbPartId | null>(null);
  const info = active ? parts[active] : null;
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const [ready, setReady] = useState(false);

  const zoom = (factor: number) => {
    const c = controls.current;
    if (!c) return;
    const offset = c.object.position.clone().sub(c.target);
    const distance = THREE.MathUtils.clamp(offset.length() * factor, MIN_DISTANCE, MAX_DISTANCE);
    c.object.position.copy(c.target).add(offset.setLength(distance));
    c.update();
  };

  const buttonClass =
    "inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";

  return (
    <div
      className={`relative h-full w-full ${active ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}`}
      data-scene-ready={ready ? "" : undefined}
    >
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: [5.3, 5.1, 6.5], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={() => setReady(true)}
        onPointerMissed={() => setActive(null)}
        aria-label={label}
        role="img"
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 8, 4]} intensity={2} />
        <Environment>
          <Lightformer intensity={2.5} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
          <Lightformer intensity={1.2} position={[-6, 2, -2]} rotation-y={Math.PI / 2} scale={[14, 3, 1]} />
          <Lightformer intensity={1} position={[6, 2, 3]} rotation-y={-Math.PI / 2} scale={[14, 3, 1]} />
        </Environment>
        <Board />
        <Traces />
        <Components active={active} onHover={setActive} />
        <ContactShadows position={[0, -0.12, 0]} opacity={0.35} scale={12} blur={2.4} far={3} frames={1} />
        <OrbitControls
          ref={controls}
          makeDefault
          enablePan={false}
          enableZoom={false}
          target={[0, 0.15, 0]}
          minPolarAngle={0.1}
          maxPolarAngle={Math.PI - 0.1}
        />
      </Canvas>
      <div
        aria-live="polite"
        data-testid="pcb-part-info"
        className="pointer-events-none absolute top-3 left-3 max-w-[min(18rem,calc(100%-1.5rem))] rounded-md border border-border bg-popover/90 px-3 py-2 backdrop-blur-sm"
      >
        {info ? (
          <>
            <p className="font-mono text-xs tracking-wider text-primary uppercase">{info.name}</p>
            <p className="mt-1 text-sm leading-snug text-popover-foreground">{info.description}</p>
          </>
        ) : (
          <p className="font-mono text-xs text-muted-foreground">{labels.viewer.hoverHint}</p>
        )}
      </div>
      <div className="absolute right-3 bottom-3 flex gap-1.5">
        <button type="button" className={buttonClass} aria-label={labels.viewer.zoomIn} onClick={() => zoom(0.85)}>
          <Plus className="size-4" />
        </button>
        <button type="button" className={buttonClass} aria-label={labels.viewer.zoomOut} onClick={() => zoom(1 / 0.85)}>
          <Minus className="size-4" />
        </button>
        <button
          type="button"
          className={buttonClass}
          aria-label={labels.viewer.reset}
          onClick={() => controls.current?.reset()}
        >
          <RotateCcw className="size-4" />
        </button>
      </div>
    </div>
  );
}
