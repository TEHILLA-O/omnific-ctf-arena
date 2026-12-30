import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(root, "..", "assets");

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) {
      const mask = -(crc & 1);
      crc = (crc >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([length, typeBuf, data, crcBuf]);
}

function createBadgePng() {
  const width = 320;
  const height = 200;
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const row = y * (width * 3 + 1);
    raw[row] = 0;
    for (let x = 0; x < width; x += 1) {
      const i = row + 1 + x * 3;
      const border = x < 8 || y < 8 || x >= width - 8 || y >= height - 8;
      const stripe = y > 28 && y < 52;
      if (border) {
        raw[i] = 196;
        raw[i + 1] = 154;
        raw[i + 2] = 58;
      } else if (stripe) {
        raw[i] = 28;
        raw[i + 1] = 62;
        raw[i + 2] = 48;
      } else {
        raw[i] = 18 + ((x + y) % 7);
        raw[i + 1] = 28 + ((x * 2) % 9);
        raw[i + 2] = 24;
      }
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  return Buffer.concat([png, Buffer.from("\nOMNIFIC{bytes_after_iend}\n", "utf8")]);
}

function createNightLog() {
  return [
    "2026-03-12T01:02:11Z 10.0.4.12 GET /health 200",
    "2026-03-12T01:04:44Z 10.0.4.18 GET /briefing 200",
    "2026-03-12T01:08:03Z 10.0.4.12 GET /health 200",
    "2026-03-12T01:11:27Z 10.0.4.31 GET /directory 200",
    "2026-03-12T01:14:09Z 10.0.4.44 GET /vault?token=OMNIFIC{odd_request_in_log} 403",
    "2026-03-12T01:14:10Z 10.0.4.44 GET /health 200",
    "2026-03-12T01:19:52Z 10.0.4.18 GET /events 200",
    "2026-03-12T01:22:16Z 10.0.4.12 GET /health 200",
    "",
  ].join("\n");
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "badge.png"), createBadgePng());
fs.writeFileSync(path.join(outDir, "night-access.log"), createNightLog());
console.log("Wrote lab assets to", outDir);
