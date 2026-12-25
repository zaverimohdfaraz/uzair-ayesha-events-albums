"use client";
import { REVEAL_AT, REVEAL_TEXT, PROMISE } from "@/lib/config";

export default function Reveal({ now }) {
  const left = now === null ? null : Date.parse(REVEAL_AT) - now;
  if (left !== null && left <= 0)
    return (
      <section className="reveal open">
        <h2 className="script">The album is open</h2>
        <p>Every photo and video shared by family and friends is here.</p>
      </section>
    );
  const s = Math.floor((left || 0) / 1000);
  const parts = [["Days", Math.floor(s / 86400)], ["Hours", Math.floor(s / 3600) % 24], ["Minutes", Math.floor(s / 60) % 60], ["Seconds", s % 60]];
  return (
    <section className="reveal">
      <p>{PROMISE} on</p>
      <strong>{REVEAL_TEXT}</strong>
      <div className="count">
        {parts.map(([label, v]) => <div key={label}><b>{left === null ? "–" : String(v).padStart(2, "0")}</b><span>{label}</span></div>)}
      </div>
      <p className="small">Visit this same site then. The album opens by itself.</p>
    </section>
  );
}
