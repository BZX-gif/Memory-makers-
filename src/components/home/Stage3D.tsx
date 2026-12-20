"use client";

import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

/**
 * PURE-3D LOOK STAGE — a WebGL theatre where the AI styling previews stand as
 * backlit lightbox panels on a circular obsidian stage.
 *
 * Time-wise movement: the carousel rotates continuously; each panel rises
 * through the floor on load, breathes with a slow bob, eases to centre stage
 * when focused, and brightens as it passes the front spotlight — while gold
 * dust drifts and the light shaft pulses. Clicking a panel selects the piece
 * and calls it to the front. Real garment photographs stay in the HTML panel
 * and galleries; only the labelled AI previews appear here.
 */

export interface StagePiece {
  id: string;
  title: string;
  image: string;
}

interface Stage3DProps {
  pieces: StagePiece[];
  selectedIds: string[];
  requestedFrontId: string | null;
  frontNonce: number;
  onSelect: (id: string) => void;
  reduceMotion: boolean;
}

const RADIUS = 2.15;
const PHOTO_W = 1.14;
const PHOTO_H = 1.71;
const AUTO_SPEED = 0.16; // rad/s — a full turn takes ~39s: slow and expensive.
const FOCUS_HOLD_MS = 3600;
const TWO_PI = Math.PI * 2;

interface StageRuntime {
  theta: number;
  mode: "auto" | "focus";
  focusIndex: number;
  focusUntil: number;
}

function nearestAngle(target: number, current: number) {
  let t = target;
  while (t - current > Math.PI) t -= TWO_PI;
  while (t - current < -Math.PI) t += TWO_PI;
  return t;
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function easeOutCubic(value: number) {
  return 1 - Math.pow(1 - value, 3);
}

/** Soft radial falloff generated locally — no network assets. */
function createGlowTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.35, "rgba(255,255,255,0.42)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/* ------------------------------------------------------------------ panels */

interface PanelProps {
  piece: StagePiece;
  index: number;
  count: number;
  texture: THREE.Texture;
  glow: THREE.Texture;
  selected: boolean;
  runtime: RefObject<StageRuntime>;
  reduceMotion: boolean;
  onSelect: (id: string) => void;
}

function StagePanel({ piece, index, count, texture, glow, selected, runtime, reduceMotion, onSelect }: PanelProps) {
  const inner = useRef<THREE.Group>(null);
  const haloMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const frameMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const revealed = useRef(reduceMotion);
  const angle = (index / count) * TWO_PI;

  useFrame((state, delta) => {
    const group = inner.current;
    if (!group) return;
    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const rt = runtime.current;
    if (!rt) return;

    const frontness = Math.cos(angle + rt.theta); // 1 when facing the audience

    // Entrance: each model rises through the stage floor on its own cue.
    const entrance = reduceMotion ? 1 : easeOutCubic(clamp01((time - 0.25 - index * 0.16) / 1.15));
    revealed.current = entrance > 0.92;

    const bob = reduceMotion ? 0 : Math.sin(time * 0.9 + index * 1.7) * 0.035;
    const lift = selected ? 0.1 : 0;
    const targetY = (entrance - 1) * 2.7 + bob + lift;
    if (reduceMotion) {
      group.position.y = targetY;
    } else {
      group.position.y = THREE.MathUtils.damp(group.position.y, targetY, 3.4, dt);
    }

    const targetScale = 1 + (selected ? 0.06 : 0) + Math.max(0, frontness - 0.88) * 0.4;
    const scale = THREE.MathUtils.damp(group.scale.x, targetScale, 4.5, dt);
    group.scale.setScalar(scale);

    if (frameMaterial.current) {
      const target = selected ? 1.15 : 0.2 + Math.max(0, frontness) * 0.55;
      frameMaterial.current.emissiveIntensity = THREE.MathUtils.damp(
        frameMaterial.current.emissiveIntensity,
        target,
        4,
        dt,
      );
    }
    if (haloMaterial.current) {
      const target = 0.05 + Math.max(0, frontness) * 0.3 + (selected ? 0.3 : 0);
      haloMaterial.current.opacity = THREE.MathUtils.damp(haloMaterial.current.opacity, target, 4, dt);
    }
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    // Never select a model that is still submerged beneath the stage floor.
    if (!revealed.current) return;
    onSelect(piece.id);
  };

  return (
    <group rotation-y={angle} position={[Math.sin(angle) * RADIUS, 0, Math.cos(angle) * RADIUS]}>
      <group ref={inner} position-y={-2.7}>
        {/* Warm halo behind the lightbox */}
        <mesh position={[0, PHOTO_H / 2, -0.12]} scale={[PHOTO_W * 1.75, PHOTO_H * 1.5, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            ref={haloMaterial}
            map={glow}
            color="#e7c184"
            transparent
            opacity={0.1}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        {/* Champagne frame */}
        <mesh position={[0, PHOTO_H / 2, 0]}>
          <boxGeometry args={[PHOTO_W + 0.1, PHOTO_H + 0.1, 0.05]} />
          <meshStandardMaterial
            ref={frameMaterial}
            color="#cfa65e"
            metalness={0.3}
            roughness={0.36}
            emissive="#6a4f26"
            emissiveIntensity={0.25}
          />
        </mesh>
        {/* The preview itself — unlit so it reads as backlit glass */}
        <mesh
          position={[0, PHOTO_H / 2, 0.031]}
          onClick={handleClick}
          onPointerOver={() => {
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "";
          }}
        >
          <planeGeometry args={[PHOTO_W, PHOTO_H]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------- scene parts */

function Lights({ reduceMotion }: { reduceMotion: boolean }) {
  const target = useMemo(() => new THREE.Object3D(), []);
  const shaftMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const shaft = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (reduceMotion) return;
    const time = state.clock.elapsedTime;
    if (shaftMaterial.current) {
      // The spotlight breathes — light with a pulse of its own.
      shaftMaterial.current.opacity = 0.055 + Math.sin(time * 1.1) * 0.014;
    }
    if (shaft.current) {
      shaft.current.rotation.y = time * 0.07;
    }
  });

  return (
    <>
      <primitive object={target} position={[0, 0.95, RADIUS]} />
      <ambientLight intensity={0.55} color="#7b7160" />
      {/* Key spotlight above the front slot — whoever arrives is the star. */}
      <spotLight
        position={[0, 5.4, RADIUS + 1.5]}
        angle={0.4}
        penumbra={0.7}
        intensity={130}
        distance={16}
        decay={1.5}
        color="#ffe7c2"
        target={target}
      />
      <spotLight position={[0, 7.5, 0]} angle={0.6} penumbra={1} intensity={75} distance={20} decay={1.5} color="#cfc6b6" />
      {/* Dual rims: warm gold left, cool sapphire right. */}
      <pointLight position={[-4.6, 2.4, -1.6]} intensity={16} distance={13} decay={1.5} color="#c9973f" />
      <pointLight position={[4.6, 2.8, -1]} intensity={12} distance={13} decay={1.5} color="#6f86c9" />
      {/* Volumetric shaft of light over the front slot */}
      <mesh ref={shaft} position={[0, 2.6, RADIUS]}>
        <coneGeometry args={[1.15, 5.2, 44, 1, true]} />
        <meshBasicMaterial
          ref={shaftMaterial}
          color="#ffdfa6"
          transparent
          opacity={0.055}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </>
  );
}

function Floor({ glow }: { glow: THREE.Texture }) {
  return (
    <>
      {/* Obsidian stage floor */}
      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[9.5, 72]} />
        <meshStandardMaterial color="#0d0d11" roughness={0.42} metalness={0.55} />
      </mesh>
      {/* Gold carousel track */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.012}>
        <ringGeometry args={[RADIUS - 0.025, RADIUS + 0.025, 140]} />
        <meshBasicMaterial color="#c9a05a" transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.012}>
        <ringGeometry args={[3.6, 3.62, 140]} />
        <meshBasicMaterial color="#c9a05a" transparent opacity={0.2} side={THREE.DoubleSide} />
      </mesh>
      {/* Pool of gold light under the front slot */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, RADIUS]}>
        <planeGeometry args={[3.1, 3.1]} />
        <meshBasicMaterial
          map={glow}
          color="#e8c286"
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </>
  );
}

function GoldDust({ reduceMotion }: { reduceMotion: boolean }) {
  const COUNT = 80;
  const points = useRef<THREE.Points>(null);

  const data = useMemo(() => {
    const positions = new Float32Array(COUNT * 3);
    const speeds = new Float32Array(COUNT);
    const phases = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i += 1) {
      const angle = Math.random() * TWO_PI;
      const radius = 0.6 + Math.random() * 4.6;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.random() * 3.9;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      speeds[i] = 0.05 + Math.random() * 0.09;
      phases[i] = Math.random() * TWO_PI;
    }
    return { positions, speeds, phases, initial: positions.slice() };
  }, []);

  useFrame((state, delta) => {
    if (reduceMotion || !points.current) return;
    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const attribute = points.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < COUNT; i += 1) {
      let y = attribute.getY(i) + data.speeds[i] * dt;
      if (y > 3.95) y = 0.02;
      attribute.setY(i, y);
      attribute.setX(i, data.initial[i * 3] + Math.sin(time * 0.3 + data.phases[i]) * 0.16);
    }
    attribute.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        color="#dcc08a"
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function CameraRig({ reduceMotion }: { reduceMotion: boolean }) {
  const camera = useThree((state) => state.camera);
  const pointer = useThree((state) => state.pointer);

  useFrame((_, delta) => {
    if (reduceMotion) return;
    const dt = Math.min(delta, 0.05);
    const ease = 1 - Math.exp(-dt * 3.2);
    camera.position.x += (pointer.x * 0.75 - camera.position.x) * ease;
    camera.position.y += (1.7 + pointer.y * 0.35 - camera.position.y) * ease;
    camera.lookAt(0, 0.95, 0);
  });

  return null;
}

/* --------------------------------------------------- carousel + textured panels */

interface PanelsProps {
  pieces: StagePiece[];
  selectedSet: Set<string>;
  runtime: RefObject<StageRuntime>;
  glow: THREE.Texture;
  reduceMotion: boolean;
  onSelect: (id: string) => void;
}

/**
 * Suspends on the preview textures. Keeps the lights, floor, dust and camera
 * alive outside of it so the stage never sits dark while images load.
 */
function TexturedPanels({ pieces, selectedSet, runtime, glow, reduceMotion, onSelect }: PanelsProps) {
  const images = useMemo(() => pieces.map((piece) => piece.image), [pieces]);
  const textures = useLoader(THREE.TextureLoader, images) as THREE.Texture[];
  const gl = useThree((state) => state.gl);
  const orbit = useRef<THREE.Group>(null);

  useEffect(() => {
    const maxAnisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    for (const texture of textures) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = maxAnisotropy;
      texture.needsUpdate = true;
    }
  }, [textures, gl]);

  // The carousel driver — continuous, time-based rotation of the whole cast.
  useFrame((_, delta) => {
    const rt = runtime.current;
    if (!rt) return;
    const dt = Math.min(delta, 0.05);

    if (rt.mode === "focus") {
      const target = nearestAngle(-(rt.focusIndex / pieces.length) * TWO_PI, rt.theta);
      if (reduceMotion) {
        rt.theta = target;
      } else {
        rt.theta += (target - rt.theta) * Math.min(1, dt * 5);
        if (Math.abs(target - rt.theta) < 0.012 && performance.now() > rt.focusUntil) {
          rt.mode = "auto";
        }
      }
      if (reduceMotion && performance.now() > rt.focusUntil) rt.mode = "auto";
    } else if (!reduceMotion) {
      rt.theta += dt * AUTO_SPEED;
    }

    if (orbit.current) orbit.current.rotation.y = rt.theta;
  });

  return (
    <group ref={orbit}>
      {pieces.map((piece, index) => (
        <StagePanel
          key={piece.id}
          piece={piece}
          index={index}
          count={pieces.length}
          texture={textures[index]}
          glow={glow}
          selected={selectedSet.has(piece.id)}
          runtime={runtime}
          reduceMotion={reduceMotion}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ export */

export default function Stage3D({
  pieces,
  selectedIds,
  requestedFrontId,
  frontNonce,
  onSelect,
  reduceMotion,
}: Stage3DProps) {
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const runtime = useRef<StageRuntime>({ theta: 0, mode: "auto", focusIndex: -1, focusUntil: 0 });
  const glow = useMemo(() => createGlowTexture(), []);

  const focusPiece = (index: number) => {
    runtime.current.focusIndex = index;
    runtime.current.mode = "focus";
    runtime.current.focusUntil = performance.now() + FOCUS_HOLD_MS;
    if (reduceMotion) {
      runtime.current.theta = nearestAngle(-(index / pieces.length) * TWO_PI, runtime.current.theta);
    }
  };

  // A chip in the HTML row can call a model to centre stage.
  useEffect(() => {
    if (!requestedFrontId) return;
    const index = pieces.findIndex((piece) => piece.id === requestedFrontId);
    if (index >= 0) focusPiece(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frontNonce]);

  const handleSelect = (id: string) => {
    const index = pieces.findIndex((piece) => piece.id === id);
    if (index >= 0) focusPiece(index);
    onSelect(id);
  };

  return (
    <div
      className="absolute inset-0"
      role="img"
      aria-label={`3D look stage featuring ${pieces.map((piece) => piece.title).join(", ")}. Use the selection buttons below the stage.`}
      onPointerLeave={() => {
        document.body.style.cursor = "";
      }}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 1.7, 6.7], fov: 34, near: 0.1, far: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ camera }) => {
          camera.lookAt(0, 0.95, 0);
        }}
      >
        <fog attach="fog" args={["#0b0b0d", 9, 19]} />
        <Lights reduceMotion={reduceMotion} />
        <Floor glow={glow} />
        <GoldDust reduceMotion={reduceMotion} />
        <CameraRig reduceMotion={reduceMotion} />
        <Suspense fallback={null}>
          <TexturedPanels
            pieces={pieces}
            selectedSet={selectedSet}
            runtime={runtime}
            glow={glow}
            reduceMotion={reduceMotion}
            onSelect={handleSelect}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
