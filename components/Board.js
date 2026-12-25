"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { COUPLE, EVENTS, PROMISE, REVEAL_TEXT } from "@/lib/config";

const W = 2970, H = 4200; // A-series shape: prints sharp up to A2
const GOLD = "#e6c583", CREAM = "#f8f1e2", NAME = "#f2d99c", DARK = "#4a2f1c"; // accent, main text, names, link
const SERIF = '"Cormorant Garamond"', SCRIPT = '"Parisienne"';

function text(g, value, y, px, { font = SERIF, weight = 600, color = CREAM, x = W / 2, width = W - 480 } = {}) {
  g.fillStyle = color;
  g.textAlign = "center";
  do g.font = `${weight} ${px}px ${font}`; while (g.measureText(value).width > width && --px > 20);
  g.fillText(value, x, y);
}

function wrap(g, value, y, px, width, opts) {
  g.font = `600 ${px}px ${SERIF}`;
  const lines = [""];
  for (const word of value.split(" ")) {
    const next = `${lines.at(-1)} ${word}`.trim();
    if (g.measureText(next).width > width) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  lines.forEach((l, i) => text(g, l, y + i * px * 1.25, px, { width, ...opts }));
  return y + lines.length * px * 1.25;
}

const picture = (src) =>
  new Promise((ok, no) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = no;
    img.src = src;
  });

async function paint(canvas, link) {
  await Promise.all([`600 100px ${SERIF}`, `400 100px ${SCRIPT}`].map((f) => document.fonts.load(f)));
  const [top, bottom, logo, couple] = await Promise.all(["flowers-top.webp", "flowers-bottom.webp", "logo.png", "couple-cream.webp"].map((f) => picture(`/art/${f}`)));
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  const bg = g.createRadialGradient(W / 2, H * 0.35, 100, W / 2, H * 0.4, H * 0.75);
  bg.addColorStop(0, "#1b5a4a");
  bg.addColorStop(0.6, "#10443a");
  bg.addColorStop(1, "#07251f");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "#c99c5e";
  g.lineWidth = 8;
  g.strokeRect(80, 80, W - 160, H - 160);
  g.lineWidth = 3;
  g.strokeRect(112, 112, W - 224, H - 224);
  const draw = (img, x, y, w) => g.drawImage(img, x, y, w, (w * img.height) / img.width);
  draw(top, 0, 0, 800);
  draw(bottom, W - 700, H - (700 * bottom.height) / bottom.width, 700);

  draw(logo, (W - 330) / 2, 150, 330);
  text(g, "THE WEDDING CELEBRATIONS OF", 665, 84, { color: GOLD, width: 1700 });
  text(g, COUPLE, 915, 270, { font: SCRIPT, weight: 400, color: NAME });
  text(g, "Scan & share your photos and videos", 1085, 112);

  // QR inside an arch
  const x = 670, w = W - 1340, y = 1160, end = 2720;
  g.beginPath();
  g.moveTo(x, end);
  g.lineTo(x, y + 300);
  g.bezierCurveTo(x, y + 140, W / 2 - 160, y + 130, W / 2, y);
  g.bezierCurveTo(W / 2 + 160, y + 130, x + w, y + 140, x + w, y + 300);
  g.lineTo(x + w, end);
  g.closePath();
  g.fillStyle = "#fffaf4";
  g.fill();
  g.lineWidth = 10;
  g.stroke();
  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, link, { width: 1260, margin: 2, errorCorrectionLevel: "H", color: { dark: "#0b2e26", light: "#fffaf4" } });
  g.drawImage(qr, (W - 1260) / 2, 1370, 1260, 1260);
  text(g, link.replace(/^https?:\/\//, "").replace(/\/$/, ""), 2680, 62, { color: DARK, width: w - 100 });

  // couple sketch, with two events on each side
  draw(couple, (W - 440) / 2, 2765, 440);
  Object.values(EVENTS).forEach((e, i) => {
    const cx = i < 2 ? 700 : W - 700, cy = 2980 + (i % 2) * 330;
    text(g, e.title, cy, 130, { font: SCRIPT, weight: 400, x: cx, width: 760, color: NAME });
    text(g, `${e.day} January`, cy + 100, 76, { x: cx, width: 760 });
  });

  const after = wrap(g, `${PROMISE} on`, 3660, 86, W - 1100);
  text(g, REVEAL_TEXT, after + 50, 140, { color: NAME, width: W - 1200 });
  text(g, "Crafted by Nexora Solutions  ·  nexorasoln.com  ·  8928173115", H - 140, 50, { color: GOLD, width: 1600 });
}

export default function Board() {
  const canvas = useRef(null);
  const [link, setLink] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => setLink(location.origin), []);
  useEffect(() => {
    if (!link) return;
    setReady(false);
    paint(canvas.current, link).then(() => setReady(true));
  }, [link]);

  const download = () => canvas.current.toBlob((blob) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "uzair-ayesha-board.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }, "image/png");

  const local = /localhost|127\.0\.0\.1/.test(link);
  return (
    <main>
      <Link href="/admin" className="back">‹ Admin</Link>
      <h2 className="section">One board for all four events</h2>
      <label className="small" htmlFor="link">The QR code opens this address</label>
      <input id="link" className="field wide" value={link} onChange={(e) => setLink(e.target.value)} />
      {local && <p className="notice err">This is a test address. Open this page on your live site before printing.</p>}
      <button className="btn wide" disabled={!ready} onClick={download}>Download board for printing</button>
      <canvas ref={canvas} className="board" />
    </main>
  );
}
