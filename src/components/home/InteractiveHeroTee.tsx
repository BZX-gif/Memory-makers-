"use client";

import { useEffect, useRef, useState } from "react";
import { TeeIllustration } from "./TeeIllustration";

const bars = [8, 15, 23, 11, 30, 18, 10, 25, 14, 32, 19, 9, 27, 16, 22, 11, 30, 14, 20, 8, 26, 17, 10, 23, 13, 29, 16, 9, 21, 13, 25, 11, 18, 8, 24, 14, 20, 10, 27, 16, 9, 22, 12, 28, 15, 20, 8, 24, 14, 18];

function InkWaterShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
      return shader;
    };
    const vertex = compile(gl.VERTEX_SHADER, "attribute vec2 position; void main(){gl_Position=vec4(position,0.0,1.0);}");
    const fragment = compile(gl.FRAGMENT_SHADER, `precision mediump float;
      uniform vec2 resolution; uniform vec2 pointer; uniform float time;
      void main(){
        vec2 uv=gl_FragCoord.xy/resolution.xy; vec2 p=uv-pointer;
        float d=length(p*vec2(1.2,.75));
        float ripple=sin(d*28.0-time*2.0 + sin(uv.x*7.0+time*.4)*1.8);
        float ink=smoothstep(.78,.96,ripple*.5+.5) * exp(-d*1.1);
        float drift=sin(uv.y*8.0+uv.x*5.0+time*.26)*.5+.5;
        vec3 verm=vec3(1.0,.22,.12); vec3 lime=vec3(.85,.95,.29);
        vec3 color=mix(verm,lime,drift);
        float alpha=ink*.15;
        gl_FragColor=vec4(color,alpha);
      }`);
    if (!vertex || !fragment) return;
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, "resolution");
    const pointer = gl.getUniformLocation(program, "pointer");
    const time = gl.getUniformLocation(program, "time");
    const mouse = { x: .5, y: .5 };
    let visible = false; let frame = 0; let lastDraw = 0; let origin = performance.now();
    const resize = () => {
      const rect = host.getBoundingClientRect(); const scale = Math.min(window.devicePixelRatio || 1, .65);
      canvas.width = Math.max(1, Math.min(960, Math.round(rect.width * scale)));
      canvas.height = Math.max(1, Math.min(600, Math.round(rect.height * scale)));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
    };
    const onPointer = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      mouse.x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      mouse.y = 1 - Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    };
    const draw = (now: number) => {
      if (!visible || document.hidden) { frame = 0; return; }
      if (now - lastDraw >= 1000 / 30) {
        gl.uniform2f(pointer, mouse.x, mouse.y);
        gl.uniform1f(time, (now - origin) / 1000);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        lastDraw = now;
      }
      frame = window.requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = window.requestAnimationFrame(draw);
    }, { threshold: 0.01 });
    observer.observe(host);
    const onVisibility = () => { if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; } else if (!document.hidden && visible && !frame) frame = requestAnimationFrame(draw); };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize(); host.addEventListener("pointermove", onPointer, { passive: true }); document.addEventListener("visibilitychange", onVisibility);
    return () => { observer.disconnect(); resizeObserver.disconnect(); host.removeEventListener("pointermove", onPointer); document.removeEventListener("visibilitychange", onVisibility); if (frame) cancelAnimationFrame(frame); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment); };
  }, []);

  return <canvas ref={canvasRef} className="ink-water" aria-hidden="true" />;
}

export function InteractiveHeroTee() {
  const [storyOpen, setStoryOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!storyOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setStoryOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", onKeyDown); };
  }, [storyOpen]);

  return <>
    <InkWaterShader />
    <div className="hero-shirt">
      <TeeIllustration fill="#FF5A36" hero className="hero-tee" />
      <button className="memory-tag-trigger" type="button" aria-label="Open the Memory Tag story" aria-haspopup="dialog" onClick={() => setStoryOpen(true)}><span>Tap to remember</span></button>
    </div>
    {storyOpen && <div className="memory-story-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setStoryOpen(false); }}>
      <section className="memory-story-dialog" role="dialog" aria-modal="true" aria-labelledby="memory-story-title">
        <button ref={closeRef} className="story-close" type="button" onClick={() => setStoryOpen(false)} aria-label="Close story">×</button>
        <div className="story-photo"><img src="/images/editorial-memory.jpg" alt="An intimate family memory, held in a photograph" /><span>1998</span></div>
        <div className="story-copy"><p className="tag-eyebrow">MEMORY TAG · NO. 0001</p><h2 id="memory-story-title">The green jacket</h2><p className="typed-memory">Dad wore it to my first day. I kept it for every day after.</p><div className="voice-wave" role="img" aria-label="Voice note waveform, 42 seconds"><i>VOICE NOTE · 0:42</i><div>{bars.map((height, index) => <span key={index} style={{ height: `${height}px` }} />)}</div></div><p className="story-byline">A little story sewn into the things we keep.</p></div>
      </section>
    </div>}
  </>;
}
