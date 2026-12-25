"use client";
import { useEffect, useState } from "react";

let offset; // server time minus phone time, so a wrong phone clock doesn't matter

export default function useClock() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    let live = true;
    offset ??= fetch("/api/time").then((r) => r.json()).then((d) => d.now - Date.now()).catch(() => 0);
    let timer;
    offset.then((o) => {
      if (!live) return;
      const tick = () => setNow(Date.now() + o);
      tick();
      timer = setInterval(tick, 1000);
    });
    return () => { live = false; clearInterval(timer); };
  }, []);
  return now; // null until known
}
