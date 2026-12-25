"use client";
import Link from "next/link";
import useClock from "./useClock";
import Reveal from "./Reveal";
import Uploader from "./Uploader";
import Gallery from "./Gallery";
import Ornament from "./Ornament";
import { COUPLE, EVENTS, REVEAL_AT, opensAt } from "@/lib/config";

export default function EventView({ event, alwaysOpen }) {
  const e = EVENTS[event];
  const now = useClock();
  const open = now !== null && now >= Date.parse(REVEAL_AT);
  const canUpload = alwaysOpen || (now !== null && now >= opensAt(e));
  return (
    <main data-theme={event}>
      <Link href="/" className="back">‹ All events</Link>
      <header className="hero arch">
        <img className="logo small-logo" src="/art/logo.png" alt="" width="242" height="292" />
        <p className="eyebrow">{COUPLE}</p>
        <h1 className="script">{e.title}</h1>
        <p>{e.when}</p>
        {e.venue && <p className="small">{e.venue}</p>}
      </header>
      <Reveal now={now} />
      {open && <Gallery event={event} />}
      {open && <Ornament />}
      {canUpload ? <Uploader event={event} revealed={open} />
        : now !== null && <p className="notice">Uploads for {e.title} open on {e.when.split(" · ")[0]}.</p>}
    </main>
  );
}
