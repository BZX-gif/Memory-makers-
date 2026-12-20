import { ArrowDown, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FilmReel } from "@/components/home/FilmReel";
import { Reveal } from "@/components/ui/Reveal";
import { featuredProducts, products } from "@/data/products";
import { getCollectionByCategory } from "@/data/collections";
import { PRODUCT_CATEGORIES } from "@/types";
import { productDisplayTitle } from "@/lib/seo";
import { formatINR } from "@/lib/utils";

const garments = products.filter((product) => product.category !== "Photo Frames");
const edit = featuredProducts.filter((product) => product.category !== "Photo Frames").slice(0, 4);
const film = [
  { src: "/images/mm-campaign-walker.jpg", label: "The imagined silhouette" },
  { src: "/images/mm-campaign-duo.jpg", label: "A dialogue in shadow" },
  { src: "/images/mm-brutalist-film-set.jpg", label: "Monumental light" },
];

export default function HomePage() {
  return (
    <div className="mm-home">
      <section className="mm-hero mm-cinema" aria-labelledby="mm-hero-title">
        <FilmReel slides={film} />
        <div className="mm-hero-copy">
          <p className="mm-kicker"><span>MM / ORIGINAL FILM 001</span> MEMORY MAKERS® · JAIPUR, INDIA</p>
          <h1 id="mm-hero-title">WHERE<br /><em>IMAGINATION</em><br />BECOMES REAL<span>.</span></h1>
          <div className="mm-hero-footline">
            <p>For the ones who never outgrew<br />the worlds they dreamed up.</p>
            <Link className="mm-cta" href="/shop">ENTER THE COLLECTION <ArrowUpRight size={16} /></Link>
          </div>
          <p className="mm-hero-index">QUALITY IN EVERY IDEA <span>— MM / 001</span></p>
        </div>
        <a className="mm-scroll" href="#collection-edit" aria-label="Scroll to the collection"><ArrowDown size={14} /> SCROLL TO EXPLORE</a>
      </section>

      <div className="mm-ribbon" aria-label="Memory makers, wearable stories, made to be remembered">
        <div>IMAGINE WITHOUT LIMITS <i>✳</i> WHERE IMAGINATION BECOMES REAL <i>✳</i> QUALITY IN EVERY DETAIL <i>✳</i> IMAGINE WITHOUT LIMITS <i>✳</i> WHERE IMAGINATION BECOMES REAL <i>✳</i></div>
      </div>

      <Reveal className="mm-scene-reveal"><section className="mm-manifesto">
        <p className="mm-kicker">A POINT OF VIEW / 001</p>
        <h2>THE WORLDS<br />YOU <em>carry.</em></h2>
        <div className="mm-manifesto-foot"><p>For the ones who grew up dreaming of other worlds—and never stopped bringing a little of them into the everyday. Thoughtful artwork. A point of view in every detail.</p><Link href="/about">THE MEMORY MAKERS STORY <ArrowUpRight size={14} /></Link></div>
        <span className="mm-vertical">QUALITY OF THOUGHT · FREEDOM OF IMAGINATION</span>
      </section></Reveal>

      <Reveal className="mm-scene-reveal"><section className="mm-edit" id="collection-edit" aria-labelledby="mm-edit-title">
        <div className="mm-section-head">
          <div><p className="mm-kicker">THE COLLECTION / MM ORIGINALS</p><h2 id="mm-edit-title">THE<br /><em>EDIT.</em></h2></div>
          <p>For the ones who never outgrew<br />the worlds they dreamed up.</p>
          <Link href="/shop">VIEW ALL {garments.length} PIECES <ArrowUpRight size={15} /></Link>
        </div>
        <div className="mm-product-grid mm-product-list">
          {edit.map((product, index) => <Reveal key={product.id} className={`mm-product-item mm-product-${index + 1}`} delay={index * 0.08}><Link href={`/product/${product.slug}`} className="mm-piece-row"><span className="mm-product-number">0{index + 1} / MM ARCHIVE</span><span className="mm-piece-title"><small>{product.category}</small><strong>{productDisplayTitle(product)}</strong></span><span className="mm-piece-price">{formatINR(product.price ?? 0)}<small>FREE SHIPPING</small></span><ArrowUpRight size={18} className="mm-piece-arrow" /></Link></Reveal>)}
        </div>
        <p className="mm-note">EDITORIAL CAMPAIGN IMAGERY / PRODUCT PHOTOGRAPHY REMAINS IN THE SHOP.</p>
      </section></Reveal>

      <Reveal className="mm-scene-reveal"><section className="mm-campaign" id="campaigns" aria-labelledby="mm-campaign-title">
        <div className="mm-campaign-top"><p className="mm-kicker">COLLECTION 001 · GRAPHIC STUDIES</p><span>01 — 03 / THE GARMENT ARCHIVE</span></div>
        <div className="mm-campaign-layout">
          <div className="mm-campaign-visual mm-campaign-main" role="img" aria-label="Conceptual fashion campaign: two figures in a monumental concrete passage">
            <Image src="/images/mm-campaign-duo.jpg" alt="" aria-hidden="true" fill sizes="(max-width: 760px) 100vw, 58vw" />
            <span>CAMPAIGN 001 / THE INNER WORLD</span>
          </div>
          <div className="mm-campaign-aside">
            <h2 id="mm-campaign-title">THE NEW<br /><em>EXPRESSION.</em></h2>
            <p>For the dreamers, the outsiders, and everyone still making a world of their own.</p>
            <Link href="/collections">EXPLORE THE COLLECTIONS <ArrowUpRight size={15} /></Link>
            <div className="mm-campaign-detail" role="img" aria-label="Conceptual campaign portrait in monochrome">
              <Image src="/images/mm-campaign-detail.jpg" alt="" aria-hidden="true" fill sizes="(max-width: 760px) 50vw, 25vw" />
              <span>STUDY 002 / FORM & LIGHT</span>
            </div>
          </div>
        </div>
        <div className="mm-campaign-bottom"><span>ART DIRECTION / MEMORY MAKERS</span><span>CAMPAIGN IMAGERY / NOT PRODUCT PHOTOGRAPHY</span></div>
      </section></Reveal>

      <Reveal className="mm-scene-reveal"><section className="mm-categories" aria-labelledby="mm-category-title">
        <div className="mm-category-intro"><p className="mm-kicker">SHAPE / SILHOUETTE / STORY</p><h2 id="mm-category-title">THREE FORMS.<br /><em>One language.</em></h2><Link href="/collections">ALL COLLECTIONS <ArrowUpRight size={15} /></Link></div>
        <div className="mm-category-list">{PRODUCT_CATEGORIES.map((category, index) => {
          const product = garments.find((item) => item.category === category);
          if (!product) return null;
          const collection = getCollectionByCategory(category);
          return <Link key={category} href={`/collections/${collection?.slug ?? "graphic-tees"}`} className="mm-category-row"><span className="mm-cat-no">0{index + 1}</span><span className="mm-cat-name">{category}</span><span className="mm-cat-mark" aria-hidden="true">{category.split(" ").map((word) => word[0]).join("")}</span><ArrowUpRight size={19} /><span className="mm-cat-count">{garments.filter((item) => item.category === category).length.toString().padStart(2, "0")} PIECES</span></Link>;
        })}</div>
      </section></Reveal>

      <Reveal className="mm-scene-reveal"><section className="mm-frame-feature mm-memory-feature">
        <div className="mm-frame-mark" aria-hidden="true"><span>MM</span><i>OBJECTS<br />OF MEANING</i><b>01 — 03</b></div>
        <div className="mm-frame-copy"><p className="mm-kicker">THE MEMORY OBJECTS / 002</p><h2>KEEP THE<br /><em>feeling.</em></h2><p>A photograph, a name, a date. Give the moments that made you a place in the world you live in now.</p><Link href="/frames">DISCOVER MEMORY FRAMES <ArrowUpRight size={15} /></Link><span className="mm-frame-index">PERSONALISED / MADE TO HOLD ONTO</span></div>
      </section></Reveal>

      <Reveal className="mm-scene-reveal"><section className="mm-last-call"><p className="mm-kicker">MEMORY MAKERS® / THE EVERYDAY, RECONSIDERED</p><h2>MAKE IT<br /><em>mean more.</em></h2><Link href="/shop">ENTER THE COLLECTION <ArrowUpRight size={15} /></Link></section></Reveal>
    </div>
  );
}
