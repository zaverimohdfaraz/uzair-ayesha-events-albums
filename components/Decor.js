// Artwork from the wedding invitation: corner flowers, lanterns and falling petals.
export function Lanterns() {
  return (
    <>
      {["l", "r"].map((side) => (
        <svg key={side} className={`lantern ${side}`} viewBox="0 0 44 150" aria-hidden="true" fill="none" stroke="currentColor">
          <line x1="22" y1="0" x2="22" y2="70" />
          <path d="M22 66l-6 6h12zM13 72h18l-3 6H16z" fill="currentColor" />
          <path d="M12 80h20l5 11v28l-5 11H12l-5-11V91z" fill="rgba(255,226,160,.75)" strokeWidth="1.2" />
          <path d="M22 80v50M7 91h30M7 119h30M14 80l-7 11M30 80l7 11M15 130h14l-3 6h-8zM22 136v8" />
          <circle cx="22" cy="146" r="2.5" fill="currentColor" />
        </svg>
      ))}
    </>
  );
}

export default function Decor() {
  return (
    <div className="decor" aria-hidden="true">
      <img className="flowers top" src="/art/flowers-top.webp" alt="" />
      <img className="flowers bottom" src="/art/flowers-bottom.webp" alt="" />
      {Array.from({ length: 12 }, (_, i) => (
        <i key={i} className="petal" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-i * 1.7}s`, animationDuration: `${12 + (i % 5) * 2}s` }} />
      ))}
    </div>
  );
}
