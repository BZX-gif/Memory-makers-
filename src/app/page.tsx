import Link from "next/link";
import { MotionFoundation } from "@/components/home/MotionFoundation";
import { InteractiveHeroTee } from "@/components/home/InteractiveHeroTee";
import { ChapterCard } from "@/components/home/ChapterCard";
import { BagLink } from "@/components/home/BagLink";
import { MemorySound } from "@/components/home/MemorySound";
import { NewsletterSignup } from "@/components/newsletter/NewsletterSignup";
import { getCatalogue } from "@/lib/products";
import { formatINR } from "@/lib/utils";
import { UNIT_PRICE } from "@/lib/pricing";

/** Chapter shells keep the approved card look; content is now a real tee. */
const chapters = [
  { number: "CHAPTER 1", title: "First Days", description: "Tees and hoodies for beginnings.", fill: "#14110F", bg: "#D9F24A", rotate: "-1deg", category: "Graphic Tees" as const, image: "/images/chapters/chapter-1.png" },
  { number: "CHAPTER 2", title: "Together", description: "Matching sets for friends and families.", fill: "#F3EBDD", bg: "#FF5A36", rotate: "2deg", category: "Graphic Polos" as const, image: "/images/chapters/chapter-2.png" },
  { number: "CHAPTER 3", title: "Heirloom", description: "Outerwear built to be handed down.", fill: "#8A7CFF", bg: "#F3EBDD", rotate: "5deg", category: "Stand-Collar Tees" as const, image: "/images/chapters/chapter-3.png" },
];

const homeFaqs = [
  {
    question: "How do sizes run?",
    answer: "Every tee lists S to XXL. Measure a tee you already love (the size guide shows how) and match the chest and length numbers — [YOUR SIZE CHART] has the verified garment measurements.",
  },
  {
    question: "When will my order arrive?",
    answer: "Orders ship in [YOUR DAYS] working days. You'll get tracking by email the moment your tees leave the studio.",
  },
  {
    question: "What if it doesn't fit?",
    answer: "Easy returns and exchanges within [YOUR RETURN WINDOW] — see Shipping & Returns for the full policy.",
  },
  {
    question: "What is the Memory Tag?",
    answer: "Every tee ships with a stitched Memory Tag label sewn into the seam. It's the brand's promise that the piece is made to be kept, passed on and remembered — [YOUR TAG DETAILS].",
  },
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

export default async function HomePage() {
  const catalogue = await getCatalogue();
  const tees = catalogue.filter((product) => product.inStock !== false);
  // One tee per chapter shell, in catalogue order (featured first).
  const featured = [...tees].sort((a, b) => Number(b.featured) - Number(a.featured));
  const picks = chapters.map((chapter, index) => {
    const byCategory = featured.find((product) => product.category === chapter.category && !featured.slice(0, index).some((taken) => taken.id === product.id));
    return byCategory ?? featured[index] ?? tees[index];
  });

  return <div className="memory-home">
    <MotionFoundation />
    <div className="memory-announcement" role="region" aria-label="Store announcement">
      <p>[YOUR OFFER / FREE SHIPPING MESSAGE]</p>
    </div>
    <header className="memory-nav">
      <Link className="memory-wordmark" href="/" aria-label="Memory Makers home">memory<span>/</span>makers</Link>
      <nav aria-label="Main navigation">
        <Link href="/tees/">Shop</Link>
        <a href="#collections">Collections</a>
        <a href="#tag">The Memory Tag</a>
        <a href="#film">Stories</a>
        <BagLink />
        <MemorySound />
      </nav>
    </header>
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
      <section className="collections-section" id="collections">
        <div className="collections-head">
          <div>
            <h2>Three chapters</h2>
            <p>Each collection is a chapter of a life.<br />[YOUR DROP DATES]</p>
          </div>
          <Link className="shop-all-link" href="/tees/">Shop all tees ↗</Link>
        </div>
        <div className="chapter-grid">
          {picks.map((product, index) => product ? <ChapterCard key={`${chapters[index].number}-${product.id}`} chapter={chapters[index]} product={product} /> : null)}
        </div>
        <p className="shop-price-note">Every tee {formatINR(UNIT_PRICE)} · MRP {formatINR(UNIT_PRICE * 2)} · free shipping</p>
      </section>
      <section className="tag-panel" id="tag">
        <div className="tag-copy">
          <p className="tag-eyebrow">THE MEMORY TAG</p>
          <h2>A label that holds a lifetime.</h2>
          <p>Tap your phone to the tag. Add a photo, a voice note, a date. Pass the garment on and the next owner inherits the whole story.</p>
          <p className="tag-note">Every tee ships with a Memory Tag label. <span>[YOUR TAG DETAILS]</span></p>
        </div>
        <div className="phone" aria-label="A preview of a Memory Tag story"><div className="phone-screen"><p className="phone-title">No. 0001 · the green jacket</p><div className="phone-photo"><span>1998</span></div><p className="phone-story">Dad wore it to my first day. [YOUR STORY]</p><div className="progress-track"><span /></div><p className="voice-note">Voice note · 0:42</p></div></div>
      </section>
      <section className="home-faq" id="questions" aria-labelledby="home-faq-title">
        <div className="section-intro"><h2 id="home-faq-title">Good questions.<br /><em>Straight answers.</em></h2></div>
        <div className="home-faq-list">
          {homeFaqs.map((faq) => (
            <details key={faq.question} className="home-faq-item">
              <summary>{faq.question}<span aria-hidden="true">+</span></summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
        <Link className="pill-button cream-button home-faq-more" href="/faq/">All questions</Link>
      </section>
      <section className="closing-cta"><h2>What will you <span>make</span><br className="desktop-break" /> them remember?</h2><a href="#collections" className="pill-button cream-button">Start your story</a></section>
    </div>
    <footer className="memory-footer">
      <NewsletterSignup compact />
      <nav className="memory-footer-links" aria-label="Footer">
        <Link href="/tees/">Shop all</Link>
        <Link href="/about/">About</Link>
        <Link href="/shipping/">Shipping &amp; returns</Link>
        <Link href="/size-guide/">Size guide</Link>
        <Link href="/faq/">FAQ</Link>
        <Link href="/contact/">Contact</Link>
        <Link href="/privacy/">Privacy</Link>
        <Link href="/terms/">Terms</Link>
      </nav>
      <p>Memory Makers. Made to be remembered.</p>
      <p><span>[YOUR INSTAGRAM]</span><span>/</span><span>[YOUR EMAIL]</span></p>
    </footer>
  </div>;
}
