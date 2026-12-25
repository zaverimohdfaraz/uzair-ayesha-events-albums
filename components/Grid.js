"use client";
export default function Grid({ items, onOpen, selected, selecting }) {
  return (
    <div className="grid">
      {items.map((m, i) => (
        <button key={m.event + m.id} className={`tile ${selected?.has(m.id) ? "sel" : ""} ${m.hidden ? "hid" : ""}`} onClick={() => onOpen(i)}
          aria-pressed={selecting ? selected.has(m.id) : undefined} aria-label={`${m.video ? "Video" : "Photo"}${m.name ? ` by ${m.name}` : ""}`}>
          {m.thumb ? <img src={m.thumb} alt="" loading="lazy" />
            : m.video ? <video src={`${m.url}#t=0.5`} muted playsInline preload="metadata" />
            : <img src={m.url} alt="" loading="lazy" />}
          {m.video && <i>▶</i>}
          {m.hidden && <em>Hidden</em>}
          {selecting && <u>{selected.has(m.id) ? "✓" : ""}</u>}
        </button>
      ))}
    </div>
  );
}
