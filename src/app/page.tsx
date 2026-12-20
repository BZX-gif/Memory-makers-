import { ArrowDown, ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { featuredProducts } from "@/data/products";

export default function HomePage() {
  const edit = featuredProducts.filter((product) => product.category !== "Photo Frames").slice(0, 4);
  return <div className="maison">
    <section className="maison-hero">
      <Image src="/images/luxury-editorial-sabo.jpg" alt="" fill priority sizes="100vw" className="maison-hero-image" />
      <div className="maison-hero-shade" />
      <div className="maison-hero-main">
        <div className="hero-overline"><span className="tiny-diamond">✳</span> THE ART OF BEING YOU <span className="overline-rule" /> EST. FOR THE MOMENTS</div>
        <h1>Make life<br/><em>memorable.</em></h1>
        <p>For the stories you wear and the moments<br className="hidden sm:block"/> you never want to forget.</p>
        <Link href="/shop" className="maison-btn"><span>EXPLORE THE COLLECTION</span><ArrowUpRight size={17} strokeWidth={1.3}/></Link>
      </div>
      <div className="hero-side-label">A WORLD OF MEANINGFUL THINGS &nbsp; / &nbsp; 01 — 03</div>
      <div className="hero-foot"><span><ArrowDown size={14}/> SCROLL TO DISCOVER</span><span>AN EVERYDAY KIND OF EXTRAORDINARY</span><span>CAMPAIGN IMAGE / AI STYLING</span></div>
      <div className="hero-seal" aria-hidden="true"><span>MADE TO</span><strong>m.</strong><span>MEAN MORE</span></div>
    </section>

    <div className="maison-ticker" aria-hidden="true"><span>THE BEAUTY IS IN THE MEANING</span><b>✳</b><em>Moments become memories.</em><b>✳</b><span>THE BEAUTY IS IN THE MEANING</span><b>✳</b><em>Moments become memories.</em></div>

    <section className="manifesto maison-wrap">
      <div className="section-meta"><span>01 / THE MEMORY MAKERS WORLD</span><span>A NOTE FROM US</span></div>
      <div className="manifesto-layout"><div className="manifesto-mark">M<span>✳</span>M<small>THE ART OF<br/>REMEMBERING</small></div><div><p className="eyebrow-gold">A LITTLE MORE MEANING IN THE EVERYDAY</p><h2>Life moves fast.<br/><em>Keep what matters.</em></h2><div className="manifesto-bottom"><p>We believe the best things aren’t just things. They’re reminders of who you are, what you love, and the moments that stay with you.</p><Link href="/about" className="maison-link">DISCOVER OUR STORY <ArrowUpRight size={15}/></Link></div></div></div>
    </section>

    <section className="world-section maison-wrap">
      <div className="section-meta"><span>02 / EXPLORE OUR WORLD</span><span>THOUGHTFULLY CURATED FOR YOU</span></div>
      <div className="world-heading"><h2>Two ways to <em>remember.</em></h2><p>Designed for your world.<br/>Inspired by your story.</p></div>
      <div className="world-grid">
        <Link href="/shop" className="world-card world-card-large"><Image src="/images/editorial-atelier.jpg" alt="" fill sizes="(max-width: 767px) 100vw, 60vw" className="object-cover"/><div className="world-shade"/><div className="world-card-top"><span>THE WEARABLE EDIT</span><span>01 / 02</span></div><div className="world-card-bottom"><div><span>FOR YOUR EVERYDAY</span><h3>Wear your <em>story.</em></h3><p>Expression, made personal.</p></div><span className="circle-arrow"><ArrowUpRight size={22}/></span></div><small className="image-disclaimer">AI STYLING IMAGE</small></Link>
        <Link href="/frames" className="world-card"><Image src="/images/editorial-memory.jpg" alt="" fill sizes="(max-width: 767px) 100vw, 40vw" className="object-cover"/><div className="world-shade"/><div className="world-card-top"><span>THE MEMORY EDIT</span><span>02 / 02</span></div><div className="world-card-bottom"><div><span>FOR YOUR FOREVER</span><h3>Keep it <em>close.</em></h3><p>Moments worth holding onto.</p></div><span className="circle-arrow"><ArrowUpRight size={22}/></span></div><small className="image-disclaimer">AI CONCEPT IMAGE</small></Link>
      </div>
    </section>

    <section className="edit-section"><div className="maison-wrap"><div className="section-meta"><span>03 / THE WEARABLE EDIT</span><span>THE PIECES THAT SPEAK TO YOU</span></div><div className="edit-heading"><div><p className="eyebrow-gold">A LITTLE SOMETHING FOR YOU</p><h2>The current <em>edit.</em></h2></div><Link href="/shop" className="maison-link">SHOP ALL PIECES <ArrowUpRight size={15}/></Link></div><div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">{edit.map((product, index) => <ProductCard key={product.id} product={product} priority={index < 2}/>)}</div><p className="catalogue-note">THE REAL THING, ALWAYS. &nbsp; / &nbsp; PRODUCT IMAGES SHOW THE ORIGINAL CATALOGUE PHOTOGRAPHS.</p></div></section>

    <section className="frame-feature"><div className="frame-feature-image"><Image src="/images/products/real/personalised-couple-frame.png" alt="Example of a personalised couple photo frame" fill sizes="(max-width: 767px) 100vw, 50vw" className="object-contain"/><span>YOUR STORY, IN A FRAME &nbsp; / &nbsp; EXAMPLE DESIGN</span></div><div className="frame-feature-copy"><p className="eyebrow-gold">04 / THE PERSONAL TOUCH</p><h2>Some moments<br/>deserve <em>forever.</em></h2><p>Your favourite photograph. A name. A date. The details that make a moment yours, brought together in a personalised memory frame.</p><Link href="/frames" className="maison-btn dark">DISCOVER MEMORY FRAMES <ArrowUpRight size={17}/></Link><div className="frame-feature-bottom"><span>MADE PERSONAL, BY YOU</span><Plus size={16}/></div></div></section>

    <section className="finale maison-wrap"><span className="finale-star">✳</span><p className="eyebrow-gold">AN INVITATION TO REMEMBER</p><h2>Collect moments.<br/><em>Make them yours.</em></h2><p>Because a life well lived is a story worth keeping.</p><Link href="/collections" className="maison-link">EXPLORE THE COLLECTIONS <ArrowRight size={15}/></Link><div className="finale-bottom"><span>MEMORY MAKERS</span><span>OBJECTS OF MEANING &nbsp; · &nbsp; MADE FOR YOU</span><span>INDIA / EVERYWHERE</span></div></section>
  </div>;
}
