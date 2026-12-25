"use client";
import { useState } from "react";
import Link from "next/link";
import useClock from "./useClock";
import Reveal from "./Reveal";
import Gallery from "./Gallery";
import Ornament from "./Ornament";
import { Lanterns } from "./Decor";
import { COUPLE, EVENTS, REVEAL_AT, opensAt } from "@/lib/config";

export default function Home() {
  const now = useClock();
  const [tab, setTab] = useState("dhamaal");
  const open = now !== null && now >= Date.parse(REVEAL_AT);

  const cards = (
    <nav className="events">
      {Object.entries(EVENTS).map(([slug, e]) => {
        const today = now !== null && now >= opensAt(e) && now < opensAt(e) + 86400000;
        return (
          <Link key={slug} href={`/${slug}`} className="event">
            <span className="date"><b>{e.day}</b>Jan</span>
            <span><span className="script">{e.title}</span><small>{today ? "Today · tap to share" : open ? "Add more photos" : now !== null && now < opensAt(e) ? `Uploads open ${e.day} January` : "Tap to share your photos"}</small></span>
            <span aria-hidden="true">›</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <main>
      <header className="hero">
        <Lanterns />
        <img className="logo" src="/art/logo.png" alt="U A monogram" width="242" height="292" />
        <p className="bismillah" lang="ar" dir="rtl">بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ</p>
        <p className="eyebrow">The Wedding Celebrations of</p>
        <h1 className="script">{COUPLE}</h1>
        <Ornament />
        <img className="couple" src="/art/couple.webp" alt="Sketch of the bride and groom exchanging rings" width="445" height="814" />
      </header>
      <Reveal now={now} />
      {open && (
        <>
          <div className="tabs" role="tablist">
            {Object.entries(EVENTS).map(([slug, e]) => (
              <button key={slug} role="tab" aria-selected={tab === slug} onClick={() => setTab(slug)}>{e.title}</button>
            ))}
          </div>
          <Gallery key={tab} event={tab} />
          <Ornament />
        </>
      )}
      <h2 className="section">{open ? "Still have photos to share?" : "Share your photos & videos"}</h2>
      {cards}
    </main>
  );
}
