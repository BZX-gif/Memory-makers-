"use client";

import dynamic from "next/dynamic";
import { create } from "zustand";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";
import { TeeIllustration } from "./TeeIllustration";
import type { CustomMemoryDesign } from "@/types";

const CustomTeePreview3D = dynamic(() => import("./CustomTeePreview3D"), { ssr: false, loading: () => null });
const garmentSizes = ["S", "M", "L", "XL", "XXL"];
const garmentColors = [
  { name: "Vermilion", hex: "#FF5A36" }, { name: "Lime", hex: "#D9F24A" }, { name: "Violet", hex: "#8A7CFF" }, { name: "Cream", hex: "#F3EBDD" },
];
type DesignStore = { text: string; year: number; color: string; setText: (text: string) => void; setYear: (year: number) => void; setColor: (color: string) => void };
const useDesign = create<DesignStore>((set) => ({ text:"", year:2024, color:garmentColors[0].hex, setText:(text)=>set({text:text.slice(0,40)}), setYear:(year)=>set({year}), setColor:(color)=>set({color}) }));

function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words=text.split(/\s+/); const lines:string[]=[]; let line="";
  for (const word of words) { const next=line ? `${line} ${word}` : word; if(context.measureText(next).width>maxWidth&&line){lines.push(line);line=word;}else line=next; }
  if(line) lines.push(line); return lines;
}

export function MemoryMaker() {
  const text = useDesign((state)=>state.text); const year=useDesign((state)=>state.year); const colorHex=useDesign((state)=>state.color);
  const setText=useDesign((state)=>state.setText); const setYear=useDesign((state)=>state.setYear); const setColor=useDesign((state)=>state.setColor);
  const [tagNumber,setTagNumber]=useState("MM-0001"); const [size,setSize]=useState("M"); const [ready,setReady]=useState(false); const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
  const { addCustomMemory, openDrawer }=useCart();
  const garmentColor=useMemo(()=>garmentColors.find((entry)=>entry.hex===colorHex)??garmentColors[0],[colorHex]);

  useEffect(()=>{
    const random=new Uint32Array(1); window.crypto.getRandomValues(random); setTagNumber(`MM-${String(1000+(random[0]%9000))}`);
    const element=document.querySelector(".memory-maker-preview"); if(!element) return;
    const observer=new IntersectionObserver(([entry])=>setReady(entry.isIntersecting),{rootMargin:"300px 0px"}); observer.observe(element); return ()=>observer.disconnect();
  },[]);

  const exportCard=useCallback(async()=>{
    if(!text.trim()){setMessage("Write a little memory first.");return;}
    setBusy(true);setMessage("");
    try {
      await document.fonts.ready;
      const canvas=document.createElement("canvas"); canvas.width=1080; canvas.height=1350;
      const context=canvas.getContext("2d"); if(!context) throw new Error("This browser can’t make the share card just yet.");
      context.fillStyle="#14110F";context.fillRect(0,0,1080,1350);
      context.fillStyle="#D9F24A";context.beginPath();context.arc(940,180,160,0,Math.PI*2);context.fill();
      context.fillStyle="#F3EBDD";context.fillRect(100,120,880,1030);
      context.fillStyle=colorHex;context.fillRect(138,158,804,825);
      context.save();context.translate(290,300);context.scale(2.1,2.1);context.beginPath();context.moveTo(130,40);context.lineTo(60,80);context.lineTo(20,160);context.lineTo(80,185);context.lineTo(100,150);context.lineTo(100,360);context.lineTo(300,360);context.lineTo(300,150);context.lineTo(320,185);context.lineTo(380,160);context.lineTo(340,80);context.lineTo(270,40);context.quadraticCurveTo(200,95,130,40);context.closePath();context.fillStyle=colorHex;context.strokeStyle="#14110F";context.lineWidth=5;context.fill();context.stroke();
      context.fillStyle="#14110F";context.textAlign="center";context.font="900 27px Fraunces, Georgia, serif";context.textBaseline="middle";context.save();context.translate(266,217);context.rotate(-.055);const lines=wrapText(context,text.trim(),146).slice(0,3);lines.forEach((line,index)=>context.fillText(line,0,index*17-12));context.restore();context.restore();
      context.fillStyle="#14110F";context.textAlign="left";context.font="900 70px Fraunces, Georgia, serif";context.fillText(String(year),155,1072);
      context.font="600 30px Caveat, cursive";context.fillText(text.trim(),410,1060,510);
      context.textAlign="left";context.font="900 36px Fraunces, Georgia, serif";context.fillText("memory",100,1260);context.fillStyle="#FF5A36";context.fillText("/",267,1260);context.fillStyle="#F3EBDD";context.fillText("makers",292,1260);
      context.textAlign="right";context.font="700 18px 'Space Grotesk', Arial, sans-serif";context.fillText(tagNumber,980,1260);
      const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob((value)=>value?resolve(value):reject(new Error("The share card couldn’t be exported.")),"image/png"));
      const file=new File([blob],`memory-makers-${tagNumber.toLowerCase()}.png`,{type:"image/png"});
      if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:"A little memory, made wearable",text:"A memory made with Memory Makers."});setMessage("Ready to share.");}
      else {const url=URL.createObjectURL(blob);const anchor=document.createElement("a");anchor.href=url;anchor.download=file.name;anchor.click();URL.revokeObjectURL(url);setMessage("Your 1080 × 1350 card is ready.");}
    } catch(error){ if(error instanceof Error&&error.name==="AbortError") return;setMessage(error instanceof Error?error.message:"The card could not be shared just yet."); }
    finally{setBusy(false);}
  },[text,year,colorHex,tagNumber]);

  const addToBag=()=>{
    setMessage(""); const design:CustomMemoryDesign={text:text.trim(),year,tagNumber};
    if(!design.text){setMessage("Write a little memory first.");return;}
    const success=addCustomMemory(design,{name:garmentColor.name,hex:garmentColor.hex},size);
    if(success){setMessage("Your memory tee is in the bag.");openDrawer();}
    else setMessage("That design couldn’t be added. Try a shorter memory.");
  };

  return <section id="make-your-memory" className="memory-maker-section" aria-labelledby="memory-maker-heading">
    <div className="memory-maker-heading"><p className="maker-kicker">A LITTLE MEMORY, MADE YOURS</p><h2 id="memory-maker-heading">Make your memory</h2><p>Write the words you want to carry. See them on a tee, then keep the design close.</p></div>
    <div className="memory-maker-layout">
      <div className="memory-maker-controls">
        <label className="maker-memory-label" htmlFor="maker-memory">Your memory <span>{text.length}/40</span></label><input id="maker-memory" className="maker-memory-input" value={text} maxLength={40} onChange={(event)=>setText(event.currentTarget.value)} placeholder="a moment worth keeping" aria-describedby="maker-memory-count"/><span id="maker-memory-count" className="maker-memory-help">Up to 40 characters, to fit right on the chest.</span>
        <fieldset className="maker-colors"><legend>Pick a garment color</legend><div>{garmentColors.map((entry)=><button key={entry.hex} type="button" className="maker-color" style={{backgroundColor:entry.hex}} onClick={()=>setColor(entry.hex)} aria-label={entry.name} aria-pressed={colorHex===entry.hex}><span>{entry.name}</span></button>)}</div></fieldset>
        <fieldset className="maker-sizes"><legend>Choose your size</legend><div>{garmentSizes.map((entry)=><button key={entry} type="button" aria-pressed={size===entry} onClick={()=>setSize(entry)}>{entry}</button>)}</div><p>Sample sizing — please confirm fit with us.</p></fieldset>
        <label className="maker-year-label" htmlFor="maker-year">The year <input id="maker-year" type="number" min="1900" max="2100" value={year} onChange={(event)=>setYear(Math.min(2100,Math.max(1900,Number(event.currentTarget.value)||2024)))} /></label>
        <div className="maker-tag-id"><span>YOUR MEMORY TAG</span><b>{tagNumber}</b></div>
        {message&&<p className="maker-status" role="status">{message}</p>}
        <div className="maker-actions"><button type="button" className="maker-share" data-mm-sound="memory" onClick={exportCard} disabled={busy}>{busy?"Making your card…":"Share"}</button><button type="button" className="maker-real" data-mm-sound="success" onClick={addToBag}>Make it real</button></div>
        <p className="maker-price-note">Your design is a custom tee. We’ll confirm the final details with you.</p>
      </div>
      <div className="memory-maker-preview" aria-label={`T-shirt preview, ${garmentColor.name}, memory ${text||"not yet entered"}, year ${year}`}>
        <div className="memory-maker-2d"><TeeIllustration fill={colorHex} className="memory-maker-fallback"/><span>{text||"YOUR MEMORY"}</span><i>{year}</i></div>
        {ready&&<CustomTeePreview3D text={text} year={year} color={colorHex}/>}
        <p className="maker-preview-id">MEMORY TAG · {tagNumber}</p>
      </div>
    </div>
  </section>;
}
