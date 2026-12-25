"use client";
import { useState } from "react";
import Link from "next/link";
import useClock from "./useClock";
import Reveal from "./Reveal";
import Gallery from "./Gallery";
import { Lanterns } from "./Decor";
import { COUPLE, EVENTS, REVEAL_AT, opensAt } from "@/lib/config";

export default function Home() {
  const now = useClock();
  const [tab, setTab] = useState("dhamaal");
  const open = now !== null && now >= Date.parse(REVEAL_AT);

  const cards = (
    <nav className="events">
      {Object.entries(EVENTS).map(([slug, e]) => {
        const started = now !== null && now >= opensAt(e);
        const today = started && now < opensAt(e) + 86400000;
        return (
          <Link key={slug} href={`/${slug}`} className={`event t-${slug}`}>
            <span className="date"><b>{e.day}</b>Jan</span>
            <span className="info">
              <span className="name">{e.title}</span>
              <small>{today ? "Today · tap to upload" : started || open ? "Tap to add photos" : `Uploads open ${e.day} January`}</small>
            </span>
            <span className="go" aria-hidden="true">›</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <main className="home">
      <header className="hero">
        <Lanterns />
        <img className="logo" src="/art/logo.png" alt="U A monogram" width="242" height="292" />
        <p className="bismillah" lang="ar" dir="rtl">بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ</p>
        <h1>{COUPLE}</h1>
        <p className="eyebrow">Wedding photo &amp; video album</p>
      </header>

      {open ? (
        <>
          <Reveal now={now} />
          <div className="tabs" role="tablist">
            {Object.entries(EVENTS).map(([slug, e]) => (
              <button key={slug} role="tab" aria-selected={tab === slug} onClick={() => setTab(slug)}>{e.title}</button>
            ))}
          </div>
          <Gallery key={tab} event={tab} />
          <h2 className="section">Still have photos to share?</h2>
          {cards}
        </>
      ) : (
        <>
          <p className="lead">Clicked photos or videos at our celebrations? <b>Upload them here.</b></p>
          <ol className="steps">
            <li><b>1</b><span>Tap your event</span></li>
            <li><b>2</b><span>Choose photos or open camera</span></li>
            <li><b>3</b><span>Everyone sees them on 12 Jan</span></li>
          </ol>
          <h2 className="section">Choose your event</h2>
          {cards}
          <Reveal now={now} />
        </>
      )}
      <img className="couple" src="/art/couple-cream.webp" alt="Sketch of the bride and groom exchanging rings" width="445" height="814" />
    </main>
  );
}
