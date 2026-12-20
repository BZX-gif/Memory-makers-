"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import { Group, MeshStandardMaterial } from "three";
import type { MutableRefObject } from "react";

useGLTF.setDecoderPath("/draco/gltf/");

function Garment({ color, rotation, dragging }: { color: string; rotation: MutableRefObject<{ x: number; y: number }>; dragging: MutableRefObject<{ active: boolean }> }) {
  const group = useRef<Group>(null);
  const { scene } = useGLTF("/models/placeholder-memory-tee.glb");
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((object) => {
      if ("isMesh" in object && object.isMesh) {
        const mesh = object as import("three").Mesh;
        if (Array.isArray(mesh.material)) mesh.material = mesh.material.map((material) => material.clone());
        else mesh.material = mesh.material.clone();
      }
    });
    return clone;
  }, [scene]);
  useEffect(() => {
    model.traverse((object) => {
      if (!object.name.startsWith("MemoryTeePart") || !("isMesh" in object) || !object.isMesh) return;
      const mesh = object as import("three").Mesh;
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        if (material instanceof MeshStandardMaterial) material.color.set(color);
      }
    });
  }, [model, color]);
  useFrame((_, delta) => {
    if (!group.current) return;
    if (!dragging.current.active) rotation.current.y += delta * .34;
    group.current.rotation.y = rotation.current.y;
    group.current.rotation.x = rotation.current.x;
  });
  return <group ref={group} scale={1.34} rotation={[.02,0,0]}><primitive object={model} position={[0,0,0]} /></group>;
}

export default function ChapterGarment3D({ color, rotation, dragging, className }: { color: string; rotation: MutableRefObject<{ x: number; y: number }>; dragging: MutableRefObject<{ active: boolean }>; className: string }) {
  return <Canvas className={className} aria-hidden="true" camera={{ position: [0,0,4.4], fov: 42 }} dpr={[1,1.2]} gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}>
    <ambientLight intensity={1.8} /><directionalLight position={[-2,4,4]} intensity={2.4} />
    <Garment color={color} rotation={rotation} dragging={dragging} />
  </Canvas>;
}
