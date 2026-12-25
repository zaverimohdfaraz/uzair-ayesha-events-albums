"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { downloadZip } from "client-zip";
import Grid from "./Grid";
import Viewer from "./Viewer";
import useClock from "./useClock";
import { everything } from "./fetchMedia";
import { EVENTS, MAX_TOTAL, REVEAL_AT, REVEAL_TEXT } from "@/lib/config";

const size = (n) => (n >= 1024 ** 3 ? `${(n / 1024 ** 3).toFixed(2)} GB` : `${(n / 1048576).toFixed(1)} MB`);
const PART = 300 * 1048576; // zip in parts so a phone doesn't run out of memory
const SHOWN = 120;

function Login() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    setError("");
    const r = await fetch("/api/admin/login", { method: "POST", body: JSON.stringify({ password }) });
    if (r.ok) location.reload();
    else setError((await r.json()).error);
  }
  return (
    <main>
      <header className="hero"><img className="logo" src="/art/logo.png" alt="" width="242" height="292" /><p className="eyebrow">Wedding album</p><h1 className="script">Admin</h1></header>
      <form onSubmit={submit} className="uploader">
        <input type="password" className="field" aria-label="Password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        <button className="btn">Sign in</button>
        {error && <p className="notice err" role="alert">{error}</p>}
      </form>
    </main>
  );
}

function Panel() {
  const [all, setAll] = useState(null);
  const [event, setEvent] = useState("dhamaal");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [oldest, setOldest] = useState(false);
  const [limit, setLimit] = useState(SHOWN);
  const [selected, setSelected] = useState(new Set());
  const [selecting, setSelecting] = useState(false);
  const [open, setOpen] = useState(null);
  const [asking, setAsking] = useState(null);
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const now = useClock();

  const load = useCallback(async () => {
    try {
      const lists = await Promise.all(Object.keys(EVENTS).map(async (slug) => [slug, await everything(slug)]));
      setAll(Object.fromEntries(lists));
      return true;
    } catch {
      setNote("Couldn't load. Check the storage settings, or sign in again.");
      return false;
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  // No refresh while a photo is open, so it can't change just before Hide or Delete is tapped.
  useEffect(() => {
    if (open !== null) return;
    const t = setInterval(() => !document.hidden && load(), 120000);
    return () => clearInterval(t);
  }, [load, open]);

  if (!all) return <main><p className="notice">{note || "Loading the album…"}</p></main>;

  const every = Object.values(all).flat();
  const total = every.reduce((n, m) => n + m.size, 0);
  const items = all[event]
    .filter((m) => filter === "all" || (filter === "hidden" ? m.hidden : filter === "videos" ? m.video : !m.video))
    .filter((m) => m.name.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => (oldest ? a.at - b.at : b.at - a.at));
  const shown = items.slice(0, limit);
  const chosen = all[event].filter((m) => selected.has(m.id));
  const reset = () => { setSelected(new Set()); setOpen(null); setLimit(SHOWN); };

  async function act(action, list) {
    setAsking(null);
    setBusy(action === "delete" ? "Deleting…" : "Saving…");
    let ok = true;
    for (let i = 0; i < list.length && ok; i += 500) {
      const r = await fetch("/api/admin/action", { method: "POST", body: JSON.stringify({ event, ids: list.slice(i, i + 500).map((m) => m.id), action }) }).catch(() => null);
      ok = !!r?.ok;
    }
    setSelected(new Set());
    setSelecting(false);
    setOpen(null);
    const loaded = await load();
    setBusy("");
    setNote(!ok ? "That didn't work. Please try again."
      : loaded ? `${list.length} ${{ delete: "deleted", hide: "hidden from guests", show: "visible to guests again" }[action]}.` : "Saved. Refresh to see it.");
  }

  function tap(i) {
    if (!selecting) return setOpen(i);
    const next = new Set(selected);
    next.has(shown[i].id) ? next.delete(shown[i].id) : next.add(shown[i].id);
    setSelected(next);
  }

  async function download(list, label) {
    const parts = [[]];
    let bytes = 0;
    for (const m of list) {
      if (bytes + m.size > PART && parts.at(-1).length) { parts.push([]); bytes = 0; }
      parts.at(-1).push(m);
      bytes += m.size;
    }
    try {
      for (const [n, part] of parts.entries()) {
        setBusy(`Preparing download ${n + 1} of ${parts.length}…`);
        async function* files() {
          for (const m of part) {
            const r = await fetch(m.url, { cache: "no-store" }); // a copy cached by <img> has no CORS headers
            if (!r.ok) throw new Error();
            yield { name: m.file, input: r };
          }
        }
        const a = document.createElement("a");
        a.href = URL.createObjectURL(await downloadZip(files()).blob());
        a.download = `${label}${parts.length > 1 ? `-part${n + 1}` : ""}.zip`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      }
      setNote("Download started.");
    } catch { setNote("Download failed. Refresh and try again."); }
    setBusy("");
  }

  const locked = now !== null && now < Date.parse(REVEAL_AT);
  return (
    <main className="admin">
      <header className="adminbar">
        <h1 className="script">Admin</h1>
        <div className="row">
          <Link className="chip" href="/admin/board">Print board</Link>
          <button className="chip" onClick={async () => { await fetch("/api/admin/login", { method: "DELETE" }); location.reload(); }}>Sign out</button>
        </div>
      </header>

      <p className="notice">{now === null ? "…" : locked ? `Guests see nothing yet. The album opens ${REVEAL_TEXT}.` : "The album is open to everyone."}</p>

      <div className="stats">
        <div><b>{every.filter((m) => !m.video).length}</b>Photos</div>
        <div><b>{every.filter((m) => m.video).length}</b>Videos</div>
        <div><b>{every.filter((m) => m.hidden).length}</b>Hidden</div>
        <div><b>{new Set(every.map((m) => m.name).filter(Boolean)).size}</b>Named guests</div>
      </div>
      <progress value={total} max={MAX_TOTAL} aria-label="Storage used" />
      <p className="small center">{size(total)} of {size(MAX_TOTAL)} used</p>

      <div className="tabs" role="tablist">
        {Object.entries(EVENTS).map(([slug, e]) => (
          <button key={slug} role="tab" aria-selected={slug === event} onClick={() => { setEvent(slug); reset(); }}>
            {e.title} · {all[slug].length}
          </button>
        ))}
      </div>

      <div className="row">
        <select aria-label="Show" value={filter} onChange={(e) => { setFilter(e.target.value); reset(); }}>
          <option value="all">Everything</option>
          <option value="photos">Photos only</option>
          <option value="videos">Videos only</option>
          <option value="hidden">Hidden only</option>
        </select>
        <select aria-label="Order" value={oldest ? "old" : "new"} onChange={(e) => { setOldest(e.target.value === "old"); setOpen(null); }}>
          <option value="new">Newest first</option>
          <option value="old">Oldest first</option>
        </select>
        <input aria-label="Search by guest name" placeholder="Search guest name" value={search} onChange={(e) => { setSearch(e.target.value); reset(); }} />
      </div>

      <div className="row">
        <button className="chip" onClick={() => { setSelecting(!selecting); setSelected(new Set()); }}>{selecting ? "Cancel selection" : "Select"}</button>
        {selecting && <button className="chip" onClick={() => setSelected(new Set(items.map((m) => m.id)))}>Select all {items.length}</button>}
        <button className="chip" onClick={async () => { setBusy("Refreshing…"); if (await load()) setNote(""); setBusy(""); }}>Refresh</button>
        {!selecting && items.length > 0 && <button className="chip" onClick={() => download(items, event)}>Download {items.length}</button>}
      </div>

      <p className="center" role="status">{busy || note}</p>
      <Grid items={shown} onOpen={tap} selected={selected} selecting={selecting} />
      {items.length === 0 && <p className="notice">Nothing here{filter !== "all" || search ? " for this filter" : " yet"}.</p>}
      {items.length > shown.length && <button className="btn ghost wide" onClick={() => setLimit(limit + SHOWN)}>Show more</button>}

      {chosen.length > 0 && (
        <div className="actionbar">
          <b>{chosen.length} selected</b>
          <button className="chip" disabled={!!busy} onClick={() => act("hide", chosen)}>Hide</button>
          <button className="chip" disabled={!!busy} onClick={() => act("show", chosen)}>Unhide</button>
          <button className="chip" disabled={!!busy} onClick={() => download(chosen, `${event}-selected`)}>Download</button>
          <button className="chip danger" disabled={!!busy} onClick={() => setAsking(chosen)}>Delete</button>
        </div>
      )}

      {open !== null && (
        <Viewer items={shown} index={open} setIndex={setOpen}>
          {(m) => <>
            <button className="chip" disabled={!!busy} onClick={() => act(m.hidden ? "show" : "hide", [m])}>{m.hidden ? "Unhide" : "Hide"}</button>
            <button className="chip danger" disabled={!!busy} onClick={() => setAsking([m])}>Delete</button>
          </>}
        </Viewer>
      )}

      {asking && (
        <div className="modal" role="alertdialog" aria-modal="true">
          <div>
            <h2>Delete {asking.length} {asking.length > 1 ? "items" : "item"} for good?</h2>
            <p>This cannot be undone. To keep it but stop guests seeing it, use Hide instead.</p>
            <div className="row">
              <button className="chip" onClick={() => setAsking(null)}>Cancel</button>
              <button className="chip" onClick={() => act("hide", asking)}>Hide instead</button>
              <button className="chip danger" onClick={() => act("delete", asking)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function Admin({ signedIn }) {
  return signedIn ? <Panel /> : <Login />;
}
