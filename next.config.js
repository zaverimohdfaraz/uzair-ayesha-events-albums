import { fileURLToPath } from "node:url";

// Keeps Next.js inside this folder, even if a parent folder has its own package-lock.json.
const root = fileURLToPath(new URL(".", import.meta.url));

export default { turbopack: { root }, outputFileTracingRoot: root };
