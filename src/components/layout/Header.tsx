"use client";

import { Menu, ShoppingBag, X, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";

const navigation = [
  { label: "Shop all tees", href: "/tees/" },
  { label: "Our story", href: "/about/" },
  { label: "Size guide", href: "/size-guide/" },
  { label: "Shipping & returns", href: "/shipping/" },
  { label: "FAQ", href: "/faq/" },
  { label: "Contact", href: "/contact/" },
  { label: "Journal", href: "/journal/" },
];

export function Header() {
  const { itemCount, hydrated, openDrawer } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", close); };
  }, [menuOpen]);

  return <header className="atelier-header">
    <div className="atelier-announcement" role="region" aria-label="Store announcement">
      <span>[YOUR OFFER / FREE SHIPPING MESSAGE]</span>
    </div>
    <div className="atelier-nav">
      <div className="atelier-nav-left">
        <button onClick={() => setMenuOpen(true)} aria-label="Open navigation" aria-expanded={menuOpen} aria-controls="atelier-menu"><Menu size={19} strokeWidth={1.4} /><span>MENU</span></button>
        <Link href="/tees/" className="desktop-nav-link">SHOP</Link>
        <Link href="/about/" className="desktop-nav-link">ABOUT</Link>
      </div>
      <Link href="/" className="atelier-logo" aria-label="Memory Makers home"><span>MEMORY MAKERS<sup>®</sup></span><small>JAIPUR · INDIA</small></Link>
      <div className="atelier-nav-right">
        <Link href="/size-guide/" className="desktop-nav-link">SIZE GUIDE</Link>
        <Link href="/faq/" className="desktop-nav-link">FAQ</Link>
        <button onClick={openDrawer} aria-label={`Open shopping bag, ${hydrated ? itemCount : 0} items`} aria-haspopup="dialog"><ShoppingBag size={17} strokeWidth={1.4}/><span>BAG ({hydrated ? itemCount : 0})</span></button>
      </div>
    </div>
    {menuOpen && <div id="atelier-menu" className="atelier-menu" role="dialog" aria-modal="true" aria-label="Navigation">
      <div className="atelier-menu-top"><span>THE MEMORY MAKERS WORLD</span><button onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X size={24}/></button></div>
      <nav>{navigation.map((item, index) => <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}><small>0{index + 1}</small><span>{item.label}</span><ArrowUpRight size={23}/></Link>)}</nav>
      <div className="atelier-menu-bottom">A LITTLE MORE MEANING IN THE EVERYDAY. <span>EST. FOR THE MOMENTS THAT MATTER</span></div>
    </div>}
  </header>;
}
