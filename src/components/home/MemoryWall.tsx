"use client";

import { useEffect, useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent, type WheelEvent } from "react";
import { createPortal } from "react-dom";

type WallStory = { id: string; year: string; caption: string; imageUrl?: string; placeholder?: boolean; demo?: boolean };
const demoStories: WallStory[] = [
  { id: "wall-demo-1", year: "SAMPLE", caption: "DEMO · a picture kept close", imageUrl: "/images/editorial-memory.jpg", demo: true },
  { id: "wall-demo-2", year: "SAMPLE", caption: "DEMO · ink on fabric", imageUrl: "/images/studio-story.jpg", demo: true },
  { id: "wall-demo-3", year: "SAMPLE", caption: "DEMO · a piece in the making", imageUrl: "/images/editorial-atelier.jpg", demo: true },
  { id: "wall-demo-4", year: "SAMPLE", caption: "DEMO · a day in the studio", imageUrl: "/images/luxury-editorial.jpg", demo: true },
  { id: "wall-demo-5", year: "SAMPLE", caption: "DEMO · made to be remembered", imageUrl: "/images/campaign-hero.jpg", demo: true },
  { id: "wall-demo-6", year: "SAMPLE", caption: "DEMO · the next chapter", imageUrl: "/images/memory-no-01.jpg", demo: true },
];
const placeholders: WallStory[] = Array.from({ length: 6 }, (_, index) => ({ id: `wall-placeholder-${index + 1}`, year: "YEAR", caption: "[REPLACE WITH REAL STORIES]", placeholder: true }));
const demoWall: WallStory[] = [...demoStories, ...placeholders];
const paint = ["#D9F24A", "#8A7CFF", "#FF5A36", "#D5C8A8", "#C5A8BC", "#B3C8BD", "#D3B49B", "#B9B2D8", "#A1B4B9", "#D7C7AE", "#C8A59D", "#B7C49B"];

export function MemoryWall() {
  const [stories, setStories] = useState<WallStory[]>(demoWall);
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState<WallStory | null>(null);
  const [adding, setAdding] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const [caption, setCaption] = useState("");
  const [year, setYear] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ active: false, x: 0, y: 0, panX: 0, panY: 0 });
  const panRef = useRef({ x: 0, y: 0 });

  useEffect(() => { setPortal(document.body); }, []);

  useEffect(() => {
    let active = true;
    void fetch("/api/wall-posts", { cache: "no-store" }).then(async (response) => {
      if (!response.ok) return;
      const data = await response.json() as { posts?: WallStory[] };
      if (active && data.posts?.length) setStories([...data.posts, ...placeholders]);
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  useEffect(() => {
    if (!selected && !adding) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") { setSelected(null); setAdding(false); } };
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", close); };
  }, [selected, adding]);

  const transform = (scale = zoom) => `translate(calc(-50% + ${panRef.current.x}px),calc(-50% + ${panRef.current.y}px)) scale(${scale})`;
  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("button,input,textarea,label")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { active: true, x: event.clientX, y: event.clientY, panX: panRef.current.x, panY: panRef.current.y };
  };
  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    panRef.current.x = dragRef.current.panX + event.clientX - dragRef.current.x;
    panRef.current.y = dragRef.current.panY + event.clientY - dragRef.current.y;
    if (trackRef.current) trackRef.current.style.transform = transform();
  };
  const endDrag = () => { dragRef.current.active = false; };
  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    const next = Math.min(1.45, Math.max(.68, zoom - event.deltaY * .001));
    setZoom(next);
    if (trackRef.current) trackRef.current.style.transform = transform(next);
  };
  const setPhotoFile = (file?: File) => {
    if (preview) URL.revokeObjectURL(preview);
    if (!file) { setPhoto(null); setPreview(""); return; }
    if (!file.type.startsWith("image/")) { setError("Choose a photo file to add your memory."); return; }
    setPhoto(file); setPreview(URL.createObjectURL(file)); setError("");
  };
  const submitStory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(""); setPending(false);
    if (!photo || !caption.trim() || !year) { setError("Add a photo, a caption, and a year first."); return; }
    const body = new FormData(); body.set("photo", photo); body.set("caption", caption.trim()); body.set("year", year);
    try {
      const response = await fetch("/api/wall-posts", { method: "POST", body });
      const result = await response.json() as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error ?? "Your memory could not be sent just yet.");
      setPending(true); setPhoto(null); setPreview(""); setCaption(""); setYear("");
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Your memory could not be sent just yet."); }
  };

  return <section className="memory-wall-section" aria-labelledby="memory-wall-title">
    <div className="memory-wall-heading"><div><p className="wall-kicker">A WALL OF WHAT WE KEEP</p><h2 id="memory-wall-title">The Memory Wall</h2></div><p>Every piece carries a little piece of someone.<br />Drag to wander. Click a photo to open its story.</p></div>
    <div className="memory-wall-stage" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onWheel={handleWheel} aria-label="Draggable wall of community memories">
      <div className="memory-wall-canvas" ref={trackRef} style={{ transform: transform(zoom) }}>
        {stories.map((story, index) => <button type="button" key={story.id} className="wall-card" style={{ left: `${18 + (index % 4) * 266}px`, top: `${22 + Math.floor(index / 4) * 252}px`, transform: `rotate(${[-7,5,-3,8,3,-6,7,-4,4,-8,6,-2][index % 12]}deg)`, backgroundColor: "#F3EBDD" }} onClick={() => { setSelected(story); window.dispatchEvent(new CustomEvent("mm:polaroid-open")); }} aria-label={`Open story ${index + 1}: ${story.caption}`}>
          <span className="wall-photo" style={{ backgroundColor: paint[index % paint.length] }}>{story.imageUrl ? <img src={story.imageUrl} alt="" loading="lazy" /> : <i aria-hidden="true">{story.placeholder ? "A MEMORY GOES HERE" : "A MEMORY"}</i>}{story.demo && <strong className="wall-demo-badge">STUDIO SAMPLE</strong>}</span><span className="wall-year">{story.year}</span><span className="wall-caption">{story.caption}</span>
        </button>)}
        <button type="button" className="wall-add-card" data-mm-sound="tap" onClick={() => { setAdding(true); setPending(false); setError(""); }}><span>+</span><b>Add yours</b><i>the next story belongs here</i></button>
      </div>
      <div className="wall-zoom-controls" aria-label="Canvas zoom"><button type="button" onClick={() => { const next = Math.max(.68, zoom - .12); setZoom(next); if (trackRef.current) trackRef.current.style.transform = transform(next); }} aria-label="Zoom out">−</button><span>{Math.round(zoom * 100)}%</span><button type="button" onClick={() => { const next = Math.min(1.45, zoom + .12); setZoom(next); if (trackRef.current) trackRef.current.style.transform = transform(next); }} aria-label="Zoom in">+</button><button type="button" onClick={() => { panRef.current = { x: 0, y: 0 }; setZoom(1); if (trackRef.current) trackRef.current.style.transform = transform(1); }} aria-label="Reset wall position">↺</button></div>
      <span className="wall-hint" aria-hidden="true">A LITTLE MORE ROOM TO REMEMBER</span>
    </div>
    {portal && createPortal(<>
    {selected && <div className="wall-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section className="wall-story-dialog" role="dialog" aria-modal="true" aria-labelledby="wall-story-heading"><button type="button" className="wall-modal-close" onClick={() => setSelected(null)} aria-label="Close memory">×</button><div className="wall-story-photo">{selected.imageUrl && <img src={selected.imageUrl} alt={selected.demo ? "Sample Memory Makers studio photograph, not a customer submission" : "Shared community memory"} loading="eager" />}</div><p className="wall-kicker">{selected.demo ? "STUDIO SAMPLE · NOT A CUSTOMER STORY" : `A MEMORY, KEPT · ${selected.year}`}</p><h3 id="wall-story-heading">{selected.caption}</h3><p>Stories grow more meaningful when they’re passed from one person to another.</p></section></div>}
    {adding && <div className="wall-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAdding(false); }}><section className="wall-add-dialog" role="dialog" aria-modal="true" aria-labelledby="wall-add-heading"><button type="button" className="wall-modal-close" onClick={() => setAdding(false)} aria-label="Close add memory form">×</button><p className="wall-kicker">LEAVE A LITTLE TRACE</p><h3 id="wall-add-heading">Add your memory</h3>{pending ? <div className="wall-pending" role="status"><b>It’s with us.</b><p>Your memory is waiting for a quick review before it joins the wall.</p><button type="button" onClick={() => setAdding(false)}>Lovely, thanks</button></div> : <form onSubmit={submitStory} className="wall-add-form"><label className="wall-upload">{preview ? <img src={preview} alt="Preview of your selected photo" /> : <span>+ Add a photo</span>}<input type="file" accept="image/jpeg,image/png,image/webp" required onChange={(event) => setPhotoFile(event.currentTarget.files?.[0])} /></label><label>Caption <input value={caption} maxLength={120} onChange={(event) => setCaption(event.currentTarget.value)} placeholder="a few words to keep" required /></label><label>Year <input type="number" min="1900" max="2100" inputMode="numeric" value={year} onChange={(event) => setYear(event.currentTarget.value)} placeholder="2024" required /></label><p className="wall-review-note">Your photo and caption are reviewed before appearing publicly.</p>{error && <p role="alert" className="wall-error">{error}</p>}<button type="submit" className="wall-submit" data-mm-sound="memory">Send for review</button></form>}</section></div>}
    </>, portal)}
  </section>;
}
