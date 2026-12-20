export function TeeIllustration({ fill, hero = false, className = "" }: { fill: string; hero?: boolean; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 400" role={hero ? "img" : undefined} aria-label={hero ? "Memory Makers tee with a stitched Memory Tag" : undefined} aria-hidden={hero ? undefined : true}>
      <path d="M130 40 L60 80 L20 160 L80 185 L100 150 L100 360 L300 360 L300 150 L320 185 L380 160 L340 80 L270 40 Q200 95 130 40 Z" fill={fill} stroke="#14110F" strokeWidth="4" strokeLinejoin="round" />
      <path d="M130 40 Q200 95 270 40" fill="none" stroke="#14110F" strokeWidth="10" />
      <path d="M110 70 L110 350 M290 70 L290 350 M100 345 L300 345" fill="none" stroke="#14110F" strokeWidth="2" strokeDasharray="7 6" opacity=".6" />
      <rect x="244" y="168" width="40" height="54" rx="4" fill="#F3EBDD" stroke="#14110F" strokeWidth="2" />
      <circle cx="264" cy="188" r="9" fill="none" stroke="#14110F" strokeWidth="3" />
      <circle cx="264" cy="188" r="3" fill="#FF5A36" />
      <rect x="252" y="206" width="24" height="3" fill="#14110F" /><rect x="252" y="212" width="16" height="3" fill="#14110F" />
      {hero && <g className="memory-ripples" fill="none" stroke="#D9F24A" strokeWidth="3" aria-hidden="true"><circle cx="264" cy="195" r="40" style={{ animationDelay: "0s" }} /><circle cx="264" cy="195" r="40" style={{ animationDelay: "1.2s" }} /><circle cx="264" cy="195" r="40" style={{ animationDelay: "2.4s" }} /></g>}
    </svg>
  );
}
