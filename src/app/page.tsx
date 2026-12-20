import Link from "next/link";
import { MotionFoundation } from "@/components/home/MotionFoundation";
import { InteractiveHeroTee } from "@/components/home/InteractiveHeroTee";
import { PinnedTagScene } from "@/components/home/PinnedTagScene";
import { ChapterCard } from "@/components/home/ChapterCard";
import { MemoryWall } from "@/components/home/MemoryWall";
import { MemoryMaker } from "@/components/home/MemoryMaker";
import { MemorySound } from "@/components/home/MemorySound";
import { NewsletterSignup } from "@/components/newsletter/NewsletterSignup";
import { products } from "@/data/products";

const chapters = [
  { number: "CHAPTER 1", title: "First Days", description: "Tees and hoodies for beginnings.", fill: "#14110F", bg: "#D9F24A", rotate: "-1deg", category: "Graphic Tees" as const },
  { number: "CHAPTER 2", title: "Together", description: "Matching sets for friends and families.", fill: "#F3EBDD", bg: "#FF5A36", rotate: "2deg", category: "Graphic Polos" as const },
  { number: "CHAPTER 3", title: "Heirloom", description: "Outerwear built to be handed down.", fill: "#8A7CFF", bg: "#F3EBDD", rotate: "5deg", category: "Stand-Collar Tees" as const },
];

function Polaroid({ year, caption, color, side }: { year: string; caption: string; color: string; side: "left" | "right" }) {
  return <figure className={`memory-polaroid polaroid-${side}`}><div className="polaroid-image" style={{ background: color }}><span>{year}</span></div><figcaption>{caption}</figcaption></figure>;
}

function Badge() {
  return <svg className="scan-badge" viewBox="0 0 160 160" role="img" aria-label="Scan. Remember. Wear."><defs><path id="badge-circle" d="M80,80 m-58,0 a58,58 0 1,1 116,0 a58,58 0 1,1 -116,0" /></defs><circle cx="80" cy="80" r="76" fill="#D9F24A" /><text><textPath href="#badge-circle">SCAN · REMEMBER · WEAR · SCAN ·</textPath></text><circle cx="80" cy="80" r="20" fill="none" stroke="#14110F" strokeWidth="2" /><circle cx="80" cy="80" r="6" fill="#FF5A36" /></svg>;
}

function Marquee() {
  const text = <span>STITCHED WITH A STORY <i aria-hidden="true">✺</i> WORN ONCE, KEPT FOREVER <i aria-hidden="true">✺</i> MADE TO BE REMEMBERED <i aria-hidden="true">✺</i></span>;
  return <div className="memory-marquee" aria-label="Stitched with a story. Worn once, kept forever. Made to be remembered."><div className="marquee-track" aria-hidden="true">{text}{text}</div></div>;
}

export default function HomePage() {
  return <div className="memory-home">
    <MotionFoundation />
    <header className="memory-nav"><Link className="memory-wordmark" href="/" aria-label="Memory Makers home">memory<span>/</span>makers</Link><nav aria-label="Main navigation"><a href="#collections">Collections</a><a href="#tag">The Memory Tag</a><a href="#film">Stories</a><Link className="bag-link" href="/cart">Bag (0)</Link><MemorySound /></nav></header>
    <div className="memory-content">
      <section className="memory-hero" aria-labelledby="hero-title"><div className="hero-grid" aria-hidden="true" />
        <h1 id="hero-title"><span>MEMORY</span><b>MAKERS</b></h1>
        <InteractiveHeroTee />
        <Polaroid year="1998" caption="dad's first jacket" color="#D9F24A" side="left" />
        <Polaroid year="2024" caption="the night we won" color="#8A7CFF" side="right" />
        <Badge />
        <div className="hero-description"><p>Every piece has a stitched Memory Tag. Tap it, and the day you got it, who you wore it with and where it goes next live on inside the fabric.</p><a className="pill-button vermilion-button" href="#collections">Shop the drop</a></div>
      </section>
      <Marquee />
      <section className="film-section" id="film"><div className="section-intro"><h2>One jacket.<br /><em>Four lifetimes.</em></h2><p>The Memory Tag follows the garment from owner to owner, so nothing is forgotten.</p></div>
        <div className="film-strip"><div className="sprockets" aria-hidden="true" /><div className="film-frames">
          {[{ year: "1998", caption: "First jacket", bg: "#D9F24A" }, { year: "2012", caption: "First day of school", bg: "#FF5A36" }, { year: "2024", caption: "The night we won", bg: "#F3EBDD" }, { year: "2051", caption: "Passed to her", bg: "#8A7CFF" }].map((frame) => <article className="film-frame" style={{ backgroundColor: frame.bg }} key={frame.year}><span>{frame.year}</span><p>{frame.caption}</p></article>)}
        </div><div className="sprockets" aria-hidden="true" /></div>
      </section>
      <section className="collections-section" id="collections"><div className="collections-head"><h2>Three chapters</h2><p>Each collection is a chapter of a life.<br />[YOUR DROP DATES]</p></div><div className="chapter-grid">{chapters.map((chapter) => { const product = products.find((item) => item.category === chapter.category); return product ? <ChapterCard key={chapter.number} chapter={chapter} product={product} /> : null; })}</div></section>
      <PinnedTagScene />
      <section className="tag-panel" id="tag"><div className="tag-copy"><p className="tag-eyebrow">THE MEMORY TAG</p><h2>A label that holds a lifetime.</h2><p>Tap your phone to the tag. Add a photo, a voice note, a date. Pass the garment on and the next owner inherits the whole story.</p></div><div className="phone" aria-label="A preview of a Memory Tag story"><div className="phone-screen"><p className="phone-title">No. 0001 · the green jacket</p><div className="phone-photo"><span>1998</span></div><p className="phone-story">Dad wore it to my first day. [YOUR STORY]</p><div className="progress-track"><span /></div><p className="voice-note">Voice note · 0:42</p></div></div></section>
      <MemoryWall />
      <MemoryMaker />
      <section className="closing-cta"><h2>What will you <span>make</span><br className="desktop-break" /> them remember?</h2><a href="#collections" className="pill-button cream-button">Start your story</a></section>
    </div>
    <footer className="memory-footer"><NewsletterSignup compact /><p>Memory Makers. Made to be remembered.</p><p><span>[YOUR INSTAGRAM]</span><span>/</span><span>[YOUR EMAIL]</span></p></footer>
  </div>;
}
