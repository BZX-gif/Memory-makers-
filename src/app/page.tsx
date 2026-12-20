import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { featuredProducts } from "@/data/products";

export default function HomePage() {
  const edit = featuredProducts.filter((product) => product.category !== "Photo Frames").slice(0, 4);
  return <div className="house-home">
    <section className="house-hero" aria-labelledby="house-hero-title">
      <Image src="/images/luxury-editorial-sabo.jpg" alt="" fill priority sizes="100vw" className="house-hero-image" />
      <div className="house-hero-shade" />
      <div className="house-hero-copy">
        <p>THE MEMORY MAKERS COLLECTION</p>
        <h1 id="house-hero-title">A life in<br/><em>moments.</em></h1>
        <span>Wear what moves you. Keep what matters.</span>
        <div className="house-actions"><Link href="/shop">DISCOVER THE COLLECTION <ArrowUpRight size={15}/></Link><Link href="/about">OUR STORY <ArrowUpRight size={15}/></Link></div>
      </div>
      <div className="house-hero-bottom"><span>MEMORY MAKERS &nbsp; / &nbsp; INDIA</span><span>AI STYLING IMAGE · ACTUAL PRODUCT MAY VARY</span></div>
    </section>

    <section className="house-intro">
      <p className="house-eyebrow">THE WORLD OF MEMORY MAKERS</p>
      <h2>Made to mean <em>more.</em></h2>
      <p className="house-intro-text">A celebration of the things that stay with us. Discover pieces that carry your story, and moments made to be held close.</p>
      <Link href="/about" className="house-underlined">DISCOVER OUR STORY <ArrowUpRight size={14}/></Link>
    </section>

    <section className="house-world" aria-label="Explore our collections">
      <Link href="/shop" className="house-world-card"><Image src="/images/campaign-sabo-atelier.jpg" alt="" fill sizes="(max-width: 767px) 100vw, 50vw" className="object-cover"/><div className="house-world-shade"/><div className="house-world-copy"><p>THE WEARABLE COLLECTION</p><h2>Wear your story.</h2><span>EXPLORE CLOTHING <ArrowUpRight size={15}/></span></div><small>AI STYLING IMAGE · ACTUAL PRODUCT MAY VARY</small></Link>
      <Link href="/frames" className="house-world-card"><Image src="/images/editorial-memory.jpg" alt="" fill sizes="(max-width: 767px) 100vw, 50vw" className="object-cover"/><div className="house-world-shade"/><div className="house-world-copy"><p>THE MEMORY COLLECTION</p><h2>Keep it close.</h2><span>EXPLORE MEMORY FRAMES <ArrowUpRight size={15}/></span></div><small>AI CONCEPT IMAGE</small></Link>
    </section>

    <section className="house-edit">
      <div className="house-edit-heading"><div><p className="house-eyebrow">A PERSONAL EXPRESSION</p><h2>The wearable edit</h2></div><Link href="/shop" className="house-underlined">VIEW ALL PIECES <ArrowUpRight size={14}/></Link></div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">{edit.map((product, index) => <ProductCard key={product.id} product={product} priority={index < 2}/>)}</div>
      <p className="house-catalogue-note">PRODUCTS SHOWN IN ORIGINAL CATALOGUE PHOTOGRAPHS</p>
    </section>

    <section className="house-frame"><div className="house-frame-photo"><Image src="/images/products/real/personalised-couple-frame.png" alt="Example of a personalised couple photo frame" fill sizes="(max-width: 767px) 100vw, 50vw" className="object-contain"/><small>EXAMPLE DESIGN</small></div><div className="house-frame-copy"><p className="house-eyebrow">THE ART OF REMEMBERING</p><h2>For the moments<br/><em>you never forget.</em></h2><p>Your favourite photograph. A name. A date. Bring the details that tell your story together in a frame made personal by you.</p><Link href="/frames" className="house-button">DISCOVER MEMORY FRAMES <ArrowRight size={16}/></Link></div></section>
    <section className="house-closing"><p className="house-eyebrow">MEMORY MAKERS</p><h2>Make it <em>meaningful.</em></h2><Link href="/collections" className="house-underlined">EXPLORE OUR COLLECTIONS <ArrowUpRight size={14}/></Link></section>
  </div>;
}
