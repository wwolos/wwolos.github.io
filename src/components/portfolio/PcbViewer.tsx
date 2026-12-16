import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { Suspense, useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import * as THREE from "three";

import { labels, type PcbPart } from "@/data/portfolio";

// Every model is scaled so its longest side has this length, whatever units the file uses.
const MODEL_SIZE = 6;
const HIGHLIGHT = new THREE.Color("#e0a15c");

/** What the pointer is over: the described part, if any, and the name the model gives that piece. */
interface Hover {
  part: PcbPart | null;
  nodeName: string;
}

// The loader replaces spaces and a few symbols in names; compare in that form.
const normalise = (name: string) => THREE.PropertyBinding.sanitizeNodeName(name.trim());

/** Walks up from the hit mesh to the closest piece of the model that has a description. */
function findPart(object: THREE.Object3D, parts: PcbPart[]): PcbPart | null {
  for (let current: THREE.Object3D | null = object; current; current = current.parent) {
    const name = current.name;
    if (!name) continue;
    const match = parts.find((part) => normalise(part.node) === name);
    if (match) return match;
  }
  return null;
}

/** Names of the hit piece and the two groups around it; any of them works as a part's `node`. */
function nearestNames(object: THREE.Object3D): string {
  const names: string[] = [];
  for (
    let current: THREE.Object3D | null = object;
    current && names.length < 3;
    current = current.parent
  ) {
    if (current.name) names.unshift(current.name);
  }
  return names.join(" / ");
}

interface ModelProps {
  url: string;
  parts: PcbPart[];
  active: PcbPart | null;
  onHover: (hover: Hover | null) => void;
  onReady: () => void;
}

function Model({ url, parts, active, onHover, onReady }: ModelProps) {
  const { scene } = useGLTF(url);
  const invalidate = useThree((state) => state.invalidate);

  const { model, floor } = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      // Own materials per mesh, so one part can glow without the others.
      object.material = Array.isArray(object.material)
        ? object.material.map((material: THREE.Material) => material.clone())
        : object.material.clone();
    });
    const bounds = new THREE.Box3().setFromObject(clone);
    const size = bounds.getSize(new THREE.Vector3());
    const scale = MODEL_SIZE / Math.max(size.x, size.y, size.z, 1e-9);
    clone.position.sub(bounds.getCenter(new THREE.Vector3()));
    const wrapper = new THREE.Group();
    wrapper.add(clone);
    wrapper.scale.setScalar(scale);
    return { model: wrapper, floor: (-size.y * scale) / 2 - 0.06 };
  }, [scene]);

  useEffect(() => {
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const isActive = active !== null && findPart(object, parts) === active;
      const materials: THREE.Material[] = Array.isArray(object.material)
        ? object.material
        : [object.material];
      for (const material of materials) {
        if (!(material instanceof THREE.MeshStandardMaterial)) continue;
        const base = (material.userData["baseEmissive"] ??= {
          color: material.emissive.clone(),
          intensity: material.emissiveIntensity,
        }) as { color: THREE.Color; intensity: number };
        material.emissive.copy(isActive ? HIGHLIGHT : base.color);
        material.emissiveIntensity = isActive ? 0.45 : base.intensity;
      }
    });
    invalidate();
  }, [model, parts, active, invalidate]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  const enter = (event: ThreeEvent<PointerEvent> | ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onHover({ part: findPart(event.object, parts), nodeName: nearestNames(event.object) });
  };

  return (
    <>
      <primitive
        object={model}
        onPointerOver={enter}
        onClick={enter}
        onPointerOut={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          onHover(null);
        }}
      />
      <ContactShadows
        position={[0, floor, 0]}
        opacity={0.35}
        scale={12}
        blur={2.4}
        far={3}
        frames={1}
      />
    </>
  );
}

const MIN_DISTANCE = 4.5;
const MAX_DISTANCE = 14;

interface PcbViewerProps {
  label: string;
  /** Address of the board's 3D model file (GLB). */
  model: string;
  parts: PcbPart[];
}

export default function PcbViewer({ label, model, parts }: PcbViewerProps) {
  const [hover, setHover] = useState<Hover | null>(null);
  const info = hover?.part ?? null;
  // Preview only: shows the name of a piece that has no description yet, to copy into the content file.
  const unlabelled = import.meta.env.DEV && hover && !hover.part ? hover.nodeName : "";
  const markReady = useMemo(() => () => setReady(true), []);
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
      className={`relative h-full w-full ${info ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}`}
      data-scene-ready={ready ? "" : undefined}
    >
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: [5.3, 5.1, 6.5], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
        onPointerMissed={() => setHover(null)}
        aria-label={label}
        role="img"
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 8, 4]} intensity={2} />
        <Environment>
          <Lightformer
            intensity={2.5}
            position={[0, 6, 0]}
            rotation-x={Math.PI / 2}
            scale={[12, 12, 1]}
          />
          <Lightformer
            intensity={1.2}
            position={[-6, 2, -2]}
            rotation-y={Math.PI / 2}
            scale={[14, 3, 1]}
          />
          <Lightformer
            intensity={1}
            position={[6, 2, 3]}
            rotation-y={-Math.PI / 2}
            scale={[14, 3, 1]}
          />
        </Environment>
        <Suspense fallback={null}>
          <Model url={model} parts={parts} active={info} onHover={setHover} onReady={markReady} />
        </Suspense>
        <OrbitControls
          ref={controls}
          makeDefault
          enablePan={false}
          enableZoom={false}
          target={[0, 0, 0]}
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
        ) : unlabelled ? (
          <p className="font-mono text-xs text-muted-foreground">
            {labels.viewer.unlabelled} <span className="text-foreground">{unlabelled}</span>
          </p>
        ) : (
          <p className="font-mono text-xs text-muted-foreground">{labels.viewer.hoverHint}</p>
        )}
      </div>
      <div className="absolute right-3 bottom-3 flex gap-1.5">
        <button
          type="button"
          className={buttonClass}
          aria-label={labels.viewer.zoomIn}
          onClick={() => zoom(0.85)}
        >
          <Plus className="size-4" />
        </button>
        <button
          type="button"
          className={buttonClass}
          aria-label={labels.viewer.zoomOut}
          onClick={() => zoom(1 / 0.85)}
        >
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
