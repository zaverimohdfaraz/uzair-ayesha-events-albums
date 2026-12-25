export async function page(event, offset = 0) {
  const r = await fetch(`/api/media?event=${event}&offset=${offset}`, { cache: "no-store" });
  if (!r.ok) throw new Error("load failed");
  return r.json();
}
export async function everything(event) {
  const items = [];
  for (;;) {
    const d = await page(event, items.length);
    if (!d.admin) throw new Error("signed out"); // otherwise an expired sign-in looks like an empty album
    items.push(...d.items);
    if (!d.items.length || items.length >= d.total) return items;
  }
}
