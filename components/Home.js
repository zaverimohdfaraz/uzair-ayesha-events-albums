"use client";
import { useState } from "react";
import Link from "next/link";
import useClock from "./useClock";
import Reveal from "./Reveal";
import Gallery from "./Gallery";
import { Lanterns } from "./Decor";
import UploadIcon from "./UploadIcon";
import { COUPLE, EVENTS, REVEAL_AT } from "@/lib/config";

export default function Home() {
  const now = useClock();
  const [tab, setTab] = useState("dhamaal");
  const open = now !== null && now >= Date.parse(REVEAL_AT);

  const cards = (
    <nav className="events">
      {Object.entries(EVENTS).map(([slug, e]) => {
        return (
          <Link key={slug} href={`/${slug}`} className={`event t-${slug}`}>
            <span className="date"><b>{e.day}</b>Jan</span>
            <span className="info">
              <span className="name">{e.title}</span>
            </span>
            <span className="go"><UploadIcon />Upload</span>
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
        <div className="frame">
          <img className="couple" src="/art/couple-cream.webp" alt="Sketch of the bride and groom exchanging rings" width="890" height="1330" />
        </div>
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
          <p className="lead">Tap your event and upload your <b>photos &amp; videos</b></p>
          {cards}
          <Reveal now={now} />
        </>
      )}
    </main>
  );
}
