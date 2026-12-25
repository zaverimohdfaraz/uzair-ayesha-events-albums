// Runs in the browser: shrinks photos and makes small previews before upload.
const toBlob = (canvas, q) => new Promise((r) => canvas.toBlob(r, "image/jpeg", q));

function draw(source, w, h, max) {
  const k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  c.getContext("2d").drawImage(source, 0, 0, c.width, c.height);
  return c;
}

async function photo(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const [w, h] = [img.naturalWidth, img.naturalHeight];
    const small = await toBlob(draw(img, w, h, 2560), 0.85);
    return { body: small && small.size < file.size ? small : file, thumb: await toBlob(draw(img, w, h, 480), 0.75) };
  } catch {
    return { body: file, thumb: null }; // format the browser can't read: keep the original
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function videoThumb(file) {
  const url = URL.createObjectURL(file);
  const v = document.createElement("video");
  Object.assign(v, { muted: true, playsInline: true, preload: "auto", src: url });
  try {
    await new Promise((ok, no) => {
      v.onseeked = ok;
      v.onerror = no;
      v.onloadeddata = () => (v.currentTime = Math.min(0.5, v.duration / 2));
      setTimeout(no, 5000);
    });
    return await toBlob(draw(v, v.videoWidth, v.videoHeight, 480), 0.75);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const prepare = async (file) =>
  file.type.startsWith("video/") ? { body: file, thumb: await videoThumb(file) } : photo(file);
