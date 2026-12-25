"use client";
import { useEffect, useRef, useState } from "react";
import { prepare } from "./prepare";
import UploadIcon from "./UploadIcon";
import { REVEAL_TEXT } from "@/lib/config";

// XHR instead of fetch, because it reports upload progress.
const put = (url, blob, type, onProgress) =>
  new Promise((ok, no) => {
    const x = new XMLHttpRequest();
    x.open("PUT", url);
    x.setRequestHeader("Content-Type", type);
    x.upload.onprogress = (e) => onProgress?.(e.loaded / e.total);
    x.onload = () => (x.status < 300 ? ok() : no(new Error("Upload failed")));
    x.onerror = x.ontimeout = () => no(new Error("The internet connection dropped"));
    x.send(blob);
  });

export default function Uploader({ event, revealed }) {
  const [name, setName] = useState("");
  const [status, setStatus] = useState(null);
  const failed = useRef([]);
  const busy = status?.busy;

  useEffect(() => { try { setName(localStorage.getItem("guest") || ""); } catch {} }, []);
  useEffect(() => {
    if (!busy) return;
    const warn = (e) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [busy]);

  async function send(file, onProgress) {
    const { body, thumb } = await prepare(file);
    const type = body.type || file.type;
    for (let attempt = 1; ; attempt++) {
      try {
        const res = await fetch("/api/upload", { method: "POST", body: JSON.stringify({ event, name, type, size: body.size, thumbSize: thumb?.size }) });
        const data = await res.json();
        if (!res.ok) throw Object.assign(new Error(data.error), { final: res.status < 500 || res.status === 507 });
        // Preview first, so a photo never shows up in the album without one.
        if (data.thumbUrl) await put(data.thumbUrl, thumb, "image/jpeg");
        await put(data.url, body, type, onProgress);
        return;
      } catch (e) {
        if (e.final || attempt === 3) throw e;
        await new Promise((r) => setTimeout(r, attempt * 2000));
      }
    }
  }

  async function upload(files) {
    if (!files.length) return;
    try { localStorage.setItem("guest", name); } catch {}
    failed.current = [];
    let done = 0, error = "";
    for (const [i, file] of files.entries()) {
      const show = (p) => setStatus({ busy: true, text: `Sending ${i + 1} of ${files.length}`, progress: (i + p) / files.length });
      show(0);
      try { await send(file, show); done++; }
      catch (e) { failed.current.push(file); error = e.message; }
    }
    setStatus({ busy: false, done, error });
  }

  const pick = (e) => { const f = [...e.target.files]; e.target.value = ""; upload(f); };

  return (
    <section className="uploader">
      <h2 className="section">Share your moments</h2>
      <input className="field" aria-label="Your name" placeholder="Your name (optional)" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
      <label className={`btn ${busy ? "off" : ""}`}>
        <UploadIcon />Choose photos & videos
        <input type="file" accept="image/*,video/*" multiple disabled={busy} onChange={pick} />
      </label>
      <label className={`btn ghost ${busy ? "off" : ""}`}>
        Open camera
        <input type="file" accept="image/*" capture="environment" disabled={busy} onChange={pick} />
      </label>
      <p className="small">Videos up to 50 MB each</p>
      <div role="status">
        {busy && (
          <div className="sending">
            <p>{status.text} · {Math.round(status.progress * 100)}%</p>
            <progress value={status.progress} max="1" />
            <p className="small">Please keep this page open.</p>
          </div>
        )}
        {status && !busy && status.done > 0 && (
          <p className="notice ok">JazakAllah! {status.done} shared. {revealed ? "They are in the album now." : `Everyone can see them here on ${REVEAL_TEXT}.`}</p>
        )}
        {status && !busy && status.error && (
          <p className="notice err">{failed.current.length} not sent: {status.error} <button className="chip" onClick={() => upload([...failed.current])}>Try again</button></p>
        )}
      </div>
    </section>
  );
}
