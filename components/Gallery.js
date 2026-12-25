"use client";
import { useEffect, useState } from "react";
import Grid from "./Grid";
import Viewer from "./Viewer";
import { page } from "./fetchMedia";

export default function Gallery({ event }) {
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let timer, live = true;
    const load = async () => {
      let wait = 60000;
      try {
        const d = await page(event);
        if (!live) return;
        if (d.locked) wait = 5000;
        else setData((old) => {
          if (!old) return d;
          const seen = new Set(d.items.map((m) => m.id));
          const same = old.total === d.total && old.items[0]?.url === d.items[0]?.url;
          return same ? old : { ...d, items: [...d.items, ...old.items.slice(d.items.length).filter((m) => !seen.has(m.id))] };
        });
        setError(false);
      } catch { setError(true); wait = 10000; }
      if (live) timer = setTimeout(load, wait);
    };
    load();
    return () => { live = false; clearTimeout(timer); };
  }, [event]);

  async function more() {
    try {
      const d = await page(event, data.items.length);
      const seen = new Set(data.items.map((m) => m.id));
      setData({ ...d, items: [...data.items, ...d.items.filter((m) => !seen.has(m.id))] });
    } catch { setError(true); }
  }

  if (!data) return <p className="notice">{error ? "Couldn't load the album. Trying again…" : "Opening the album…"}</p>;
  return (
    <section>
      <p className="small center">{data.total ? `${data.total} ${data.total === 1 ? "memory" : "memories"}` : "No photos here yet"}</p>
      <Grid items={data.items} onOpen={setOpen} />
      {data.items.length < data.total && <button className="btn ghost wide" onClick={more}>Show more</button>}
      {open !== null && <Viewer items={data.items} index={open} setIndex={setOpen} />}
    </section>
  );
}
