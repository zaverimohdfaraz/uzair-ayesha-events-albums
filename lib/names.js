export const ID = /^\d+-[a-f0-9]+~[\w-]*\.[a-z0-9]+$/;
export const fileName = (event, id) => {
  const [stem, ext] = id.split(".");
  const [ts, rand] = stem.split("~")[0].split("-");
  const d = new Date(Number(ts) + 5.5 * 3600000).toISOString(); // India time
  return `${event}-${d.slice(0, 10)}-${d.slice(11, 19).replaceAll(":", "")}-${rand.slice(0, 4)}.${ext}`;
};
