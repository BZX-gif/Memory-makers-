"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import { CanvasTexture, Group, Mesh, MeshStandardMaterial, SRGBColorSpace } from "three";

const MODEL = "/models/placeholder-memory-tee.glb";
useGLTF.setDecoderPath("/draco/gltf/");

function PreviewGarment({ text, year, color }: { text: string; year: number; color: string }) {
  const root = useRef<Group>(null);
  const { scene } = useGLTF(MODEL);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((object) => {
      if ("isMesh" in object && object.isMesh) {
        const mesh = object as Mesh;
        if (Array.isArray(mesh.material)) mesh.material = mesh.material.map((material) => material.clone());
        else mesh.material = mesh.material.clone();
      }
    });
    return clone;
  }, [scene]);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas"); canvas.width = 512; canvas.height = 256;
    const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; return map;
  }, []);
  useEffect(() => {
    const canvas = texture.image as HTMLCanvasElement;
    const context = canvas.getContext("2d"); if (!context) return;
    context.clearRect(0,0,canvas.width,canvas.height); context.fillStyle="#14110F";
    const words = text.trim() || "YOUR MEMORY"; const chars = words.split(" "); const lines: string[]=[]; let line="";
    context.font="700 42px Fraunces, Georgia, serif";
    for (const word of chars) { const next=line ? `${line} ${word}` : word; if (context.measureText(next).width > 465 && line) { lines.push(line); line=word; } else line=next; }
    if (line) lines.push(line);
    lines.slice(0,3).forEach((entry,index)=>context.fillText(entry, 18, 102+index*58));
    context.font="600 25px 'Space Grotesk', Arial, sans-serif"; context.fillText(String(year), 18, 238);
    texture.needsUpdate=true;
  }, [text, year, texture]);
  useEffect(() => {
    model.traverse((object) => {
      if (!object.name.startsWith("MemoryTeePart") || !("isMesh" in object) || !object.isMesh) return;
      const mesh=object as Mesh;
      for (const material of Array.isArray(mesh.material)?mesh.material:[mesh.material]) if (material instanceof MeshStandardMaterial) material.color.set(color);
    });
  }, [model,color]);
  useFrame((_,delta)=>{ if(root.current) root.current.rotation.y += delta*.24; });
  return <group ref={root} scale={1.3} rotation={[.02,-.28,0]}><primitive object={model}/><mesh position={[.445,.045,.081]}><planeGeometry args={[.29,.37]}/><meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false}/></mesh></group>;
}

export default function CustomTeePreview3D({ text, year, color }: { text: string; year: number; color: string }) {
  return <Canvas aria-hidden="true" camera={{ position:[0,0,4.6],fov:40 }} dpr={[1,1.25]} gl={{alpha:true,antialias:false,powerPreference:"low-power"}}>
    <ambientLight intensity={1.7}/><directionalLight position={[-2,4,5]} intensity={2.3}/><PreviewGarment text={text} year={year} color={color}/>
  </Canvas>;
}
