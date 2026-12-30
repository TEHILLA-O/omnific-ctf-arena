import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number.parseInt(process.env.PORT ?? "3000", 10);
const dataFile = process.env.DATA_FILE ?? path.join(root, "..", "data", "state.json");

const { app } = createApp({ dataFile });

app.listen(port, "0.0.0.0", () => {
  console.log(`Omnific CTF Arena listening on ${port}`);
});
