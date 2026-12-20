import { ArrowDown, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { products, featuredProducts } from "@/data/products";
import { getCollectionByCategory } from "@/data/collections";
import { PRODUCT_CATEGORIES } from "@/types";
import { productDisplayTitle } from "@/lib/seo";

const garments = products.filter((product) => product.category !== "Photo Frames");
const lead = products.find((product) => product.slug === "sabo-black-tee") ?? garments[0];
const edit = featuredProducts.filter((product) => product.category !== "Photo Frames").slice(0, 4);

export default function HomePage() {
  return (
    <div className="mm-home">
      <section className="mm-hero" aria-labelledby="mm-hero-title">
        <div className="mm-hero-copy">
          <p className="mm-kicker"><span>01 / 04</span> MEMORY MAKERS® · JAIPUR, INDIA</p>
          <h1 id="mm-hero-title">MEMORY<br /><span>MAKERS</span><b>®</b></h1>
          <div className="mm-hero-statement">
            <span className="mm-rule" />
            <p>MORE THAN CLOTHING.<br /><strong>A STATEMENT OF IDENTITY.</strong></p>
          </div>
          <Link className="mm-cta" href="/shop">EXPLORE THE COLLECTION <ArrowUpRight size={16} /></Link>
          <p className="mm-hero-index">GARMENTS THAT CARRY A STORY <span>— MM / 001</span></p>
        </div>
        <Link href={`/product/${lead.slug}`} className="mm-hero-image" aria-label={`Discover ${productDisplayTitle(lead)}`}>
          <Image src={lead.images[0]} alt={`${productDisplayTitle(lead)} — original catalogue photograph`} fill priority sizes="(max-width: 800px) 100vw, 48vw" />
          <span className="mm-image-index">FIG. 01 <i>THE ORIGINAL</i></span>
          <span className="mm-image-link">VIEW PIECE <ArrowUpRight size={15} /></span>
        </Link>
        <a className="mm-scroll" href="#collection-edit" aria-label="Scroll to the collection"><ArrowDown size={14} /> SCROLL TO EXPLORE</a>
      </section>

      <div className="mm-ribbon" aria-label="Memory makers, wearable stories, made to be remembered">
        <div>MEMORY MAKERS <i>✳</i> WEAR YOUR STORY <i>✳</i> MADE TO BE REMEMBERED <i>✳</i> MEMORY MAKERS <i>✳</i> WEAR YOUR STORY <i>✳</i></div>
      </div>

      <section className="mm-manifesto">
        <p className="mm-kicker">A POINT OF VIEW / 001</p>
        <h2>WEAR WHAT<br />YOU <em>believe.</em></h2>
        <div className="mm-manifesto-foot"><p>Personal symbols. Familiar worlds. A little piece of the things that make you, you.</p><Link href="/about">THE MEMORY MAKERS STORY <ArrowUpRight size={14} /></Link></div>
        <span className="mm-vertical">OBJECTS OF MEANING · EST. MMXX</span>
      </section>

      <section className="mm-edit" id="collection-edit" aria-labelledby="mm-edit-title">
        <div className="mm-section-head">
          <div><p className="mm-kicker">THE CATALOGUE / ACTUAL PIECES</p><h2 id="mm-edit-title">THE<br /><em>EDIT.</em></h2></div>
          <p>Real garments. Original artwork.<br />Photographed as supplied.</p>
          <Link href="/shop">VIEW ALL {garments.length} DESIGNS <ArrowUpRight size={15} /></Link>
        </div>
        <div className="mm-product-grid">
          {edit.map((product, index) => <div className={`mm-product-item mm-product-${index + 1}`} key={product.id}><ProductCard product={product} priority={index < 2} /><span className="mm-product-number">0{index + 1} / MM ARCHIVE</span></div>)}
        </div>
        <p className="mm-note">THE ORIGINAL PHOTOGRAPHS ARE PRESERVED. COLOUR AND PRINT MAY VARY BY SCREEN.</p>
      </section>

      <section className="mm-campaign" id="campaigns" aria-labelledby="mm-campaign-title">
        <div className="mm-campaign-top"><p className="mm-kicker">COLLECTION 001 · GRAPHIC STUDIES</p><span>01 — 03 / THE GARMENT ARCHIVE</span></div>
        <div className="mm-campaign-layout">
          <Link href={`/product/${garments[2]?.slug ?? lead.slug}`} className="mm-campaign-visual mm-campaign-main">
            <Image src={garments[2]?.images[0] ?? lead.images[0]} alt={`${productDisplayTitle(garments[2] ?? lead)} original catalogue image`} fill sizes="(max-width: 760px) 100vw, 58vw" />
            <span>STUDY 001 / FRONT GRAPHIC</span>
          </Link>
          <div className="mm-campaign-aside">
            <h2 id="mm-campaign-title">THE NEW<br /><em>EXPRESSION.</em></h2>
            <p>Wearable references to the characters, stories and worlds that stay with us.</p>
            <Link href="/collections">EXPLORE THE COLLECTIONS <ArrowUpRight size={15} /></Link>
            <Link href={`/product/${garments[4]?.slug ?? lead.slug}`} className="mm-campaign-detail">
              <Image src={garments[4]?.images[0] ?? lead.images[0]} alt={`${productDisplayTitle(garments[4] ?? lead)} original photograph`} fill sizes="(max-width: 760px) 50vw, 25vw" />
              <span>DETAIL / 002 ↗</span>
            </Link>
          </div>
        </div>
        <div className="mm-campaign-bottom"><span>ART DIRECTION / MEMORY MAKERS</span><span>NO REPRODUCTIONS. ORIGINAL PRODUCT PHOTOGRAPHY.</span></div>
      </section>

      <section className="mm-categories" aria-labelledby="mm-category-title">
        <div className="mm-category-intro"><p className="mm-kicker">SHAPE / SILHOUETTE / STORY</p><h2 id="mm-category-title">THREE FORMS.<br /><em>One language.</em></h2><Link href="/collections">ALL COLLECTIONS <ArrowUpRight size={15} /></Link></div>
        <div className="mm-category-list">{PRODUCT_CATEGORIES.map((category, index) => {
          const product = garments.find((item) => item.category === category);
          if (!product) return null;
          const collection = getCollectionByCategory(category);
          return <Link key={category} href={`/collections/${collection?.slug ?? "graphic-tees"}`} className="mm-category-row"><span className="mm-cat-no">0{index + 1}</span><span className="mm-cat-name">{category}</span><span className="mm-cat-image"><Image src={product.images[0]} alt="" fill sizes="130px" /></span><ArrowUpRight size={19} /><span className="mm-cat-count">{garments.filter((item) => item.category === category).length.toString().padStart(2, "0")} PIECES</span></Link>;
        })}</div>
      </section>

      <section className="mm-frame-feature">
        <div className="mm-frame-image"><Image src="/images/products/real/personalised-couple-frame.png" alt="Example of a personalised couple photo frame" fill sizes="(max-width: 760px) 100vw, 50vw" /><span>PERSONALISED MEMORY FRAME / EXAMPLE</span></div>
        <div className="mm-frame-copy"><p className="mm-kicker">A DIFFERENT KIND OF KEEPSAKE</p><h2>KEEP THE<br /><em>moment.</em></h2><p>A photograph, a name, a date. Make a place for the moments you never want to misplace.</p><Link href="/frames">DISCOVER MEMORY FRAMES <ArrowUpRight size={15} /></Link><span className="mm-frame-index">MM / OBJECTS OF MEANING</span></div>
      </section>

      <section className="mm-last-call"><p className="mm-kicker">MEMORY MAKERS® / THE EVERYDAY, RECONSIDERED</p><h2>MAKE IT<br /><em>mean more.</em></h2><Link href="/shop">ENTER THE COLLECTION <ArrowUpRight size={15} /></Link></section>
    </div>
  );
}
