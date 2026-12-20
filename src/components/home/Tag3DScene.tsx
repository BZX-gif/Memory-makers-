"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Suspense, useMemo } from "react";
import { Color, Group, MeshStandardMaterial, Vector3 } from "three";
import type { MutableRefObject } from "react";

const MODEL = "/models/placeholder-memory-tee.glb";
useGLTF.setDecoderPath("/draco/gltf/");
const start = new Vector3(0, .04, 4.8);
const close = new Vector3(.44, .06, 1.25);
const ink = new Color("#F3EBDD");
const panel = new Color("#1F1A16");

function smoothstep(value: number) { const x = Math.min(1, Math.max(0, value)); return x*x*(3-2*x); }

function Garment({ progress }: { progress: MutableRefObject<{ current: number }> }) {
  const { scene } = useGLTF(MODEL);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((object) => {
      if ("isMesh" in object && object.isMesh) {
        const mesh = object as import("three").Mesh;
        if (Array.isArray(mesh.material)) mesh.material = mesh.material.map((material) => material.clone());
        else mesh.material = mesh.material.clone();
        mesh.castShadow = true; mesh.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);
  const tag = useMemo(() => model.getObjectByName("MemoryTag") as Group | undefined, [model]);
  const patchMaterial = useMemo(() => {
    const patch = model.getObjectByName("MemoryTagPart15") as import("three").Mesh | undefined;
    if (!patch) return undefined;
    const material = Array.isArray(patch.material) ? patch.material[0] : patch.material;
    return material instanceof MeshStandardMaterial ? material.color : undefined;
  }, [model]);
  const vector = useMemo(() => new Vector3(), []);
  useFrame(({ camera }, delta) => {
    const value = progress.current.current;
    const zoom = smoothstep((value - .36) / .43);
    vector.lerpVectors(start, close, zoom);
    camera.position.lerp(vector, 1 - Math.exp(-delta * 6));
    camera.lookAt(.45 * zoom, .04 * zoom, 0);
    if (tag) {
      const unfold = smoothstep((value - .68) / .24);
      const targetX = 1 + unfold * 1.05;
      const targetY = 1 + unfold * 1.35;
      tag.scale.x += (targetX - tag.scale.x) * Math.min(1, delta * 7);
      tag.scale.y += (targetY - tag.scale.y) * Math.min(1, delta * 7);
      tag.position.z += ((unfold * .22) - tag.position.z) * Math.min(1, delta * 7);
      if (patchMaterial) patchMaterial.lerpColors(ink, panel, unfold);
    }
  });
  return <primitive object={model} scale={1.24} position={[0,-.04,0]} />;
}

function LoadingShape() { return <mesh><planeGeometry args={[2.3,1.9]} /><meshBasicMaterial color="#FF5A36" /></mesh>; }

export default function Tag3DScene({ progress }: { progress: MutableRefObject<{ current: number }> }) {
  return <Canvas className="tag-scene-canvas" camera={{ position: [0,.04,4.8], fov: 38, near: .1, far: 30 }} dpr={[1,1.25]} gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}>
    <ambientLight intensity={1.5} /><directionalLight position={[-3,4,5]} intensity={2.4} /><directionalLight position={[2,-3,-2]} intensity={.75} />
    <Suspense fallback={<LoadingShape />}><Garment progress={progress} /></Suspense>
  </Canvas>;
}

useGLTF.preload(MODEL);
