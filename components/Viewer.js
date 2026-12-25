"use client";
import { useEffect, useRef } from "react";

export default function Viewer({ items, index, setIndex, children }) {
  const m = items[index];
  const touch = useRef(0);
  const go = (d) => setIndex((index + d + items.length) % items.length);
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", key); document.body.style.overflow = ""; };
  });
  if (!m) return null;
  const when = new Date(m.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
  return (
    <div className="viewer" role="dialog" aria-modal="true"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (!m.video && Math.abs(d) > 60) go(d < 0 ? 1 : -1); }}>
      <button className="chip close" onClick={() => setIndex(null)} aria-label="Close">✕</button>
      <p className="small">{index + 1} of {items.length}</p>
      {m.video ? <video key={m.id} src={m.url} controls autoPlay playsInline /> : <img src={m.url} alt="" />}
      <p>{m.name ? `${m.name} · ` : ""}{when}</p>
      <div className="bar">
        <button className="chip" onClick={() => go(-1)} aria-label="Previous">‹</button>
        <a className="chip" href={`/api/file?event=${m.event}&id=${encodeURIComponent(m.id)}`}>Save</a>
        {children?.(m)}
        <button className="chip" onClick={() => go(1)} aria-label="Next">›</button>
      </div>
    </div>
  );
}
