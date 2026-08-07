import { deflateSync } from "node:zlib";

/**
 * A tiny PNG writer, so scratch fixtures carry real image bytes.
 *
 * The alternative was an SVG or a placeholder URL, and both would be fixtures
 * the product could not actually hold: uploads are validated by magic bytes
 * and accept JPEG/PNG/WebP/GIF only. A fixture that cannot travel the real
 * upload path proves nothing about the real display. This writes an honest
 * PNG — signature, IHDR, IDAT, IEND — which is exactly what a photograph
 * dropped into a channel becomes.
 *
 * No dependency: `zlib` is built in and PNG's container is four chunks.
 */

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

/**
 * A drawing surface: an RGB pixel buffer with the few primitives a suggestive
 * scene needs. Not a graphics library — enough to make each step of a guide
 * visibly different from the one before it, which is the whole job.
 */
export function canvas(width, height, background) {
  const pixels = Buffer.alloc(width * height * 3);
  const put = (x, y, [r, g, b]) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = (y * width + x) * 3;
    pixels[i] = r;
    pixels[i + 1] = g;
    pixels[i + 2] = b;
  };

  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) put(x, y, background);

  const api = {
    rect(x, y, w, h, colour) {
      for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) put(x + dx, y + dy, colour);
      return api;
    },
    disc(cx, cy, r, colour) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r) put(cx + dx, cy + dy, colour);
        }
      }
      return api;
    },
    /** A soft warm wash from the floor, so a scene reads as lit, not flat. */
    glow(colour, strength = 0.5) {
      for (let y = 0; y < height; y++) {
        const t = (y / height) ** 2 * strength;
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 3;
          for (let c = 0; c < 3; c++) {
            pixels[i + c] = Math.round(pixels[i + c] * (1 - t) + colour[c] * t);
          }
        }
      }
      return api;
    },
    toPng() {
      // One filter byte (0 = none) in front of each scanline.
      const raw = Buffer.alloc(height * (width * 3 + 1));
      for (let y = 0; y < height; y++) {
        raw[y * (width * 3 + 1)] = 0;
        pixels.copy(raw, y * (width * 3 + 1) + 1, y * width * 3, (y + 1) * width * 3);
      }

      const ihdr = Buffer.alloc(13);
      ihdr.writeUInt32BE(width, 0);
      ihdr.writeUInt32BE(height, 4);
      ihdr[8] = 8; // 8 bits per channel
      ihdr[9] = 2; // truecolour RGB
      // 10-12: deflate, adaptive filtering, no interlace — all zero.

      return Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        chunk("IHDR", ihdr),
        chunk("IDAT", deflateSync(raw, { level: 9 })),
        chunk("IEND", Buffer.alloc(0)),
      ]);
    },
  };

  return api;
}

const NIGHT = [22, 20, 19];
const AMBER = [200, 121, 65];
const CREAM = [232, 224, 210];
const SLATE = [70, 74, 80];
const DEEP = [40, 38, 36];

/**
 * The scratch scenes.
 *
 * Each is a flat, obvious shape arrangement — a kettle, a cup, a house — so
 * that walking a guide on the kiosk shows three unmistakably different
 * pictures. They are not art; they are "this step is not the last step",
 * rendered.
 */
export const SCENES = {
  kettle() {
    const c = canvas(960, 640, NIGHT).glow(DEEP, 0.6);
    c.rect(300, 250, 300, 260, SLATE); // body
    c.rect(560, 300, 110, 40, SLATE); // spout
    c.rect(380, 200, 140, 50, SLATE); // lid
    c.rect(300, 500, 300, 30, DEEP); // base
    c.disc(450, 180, 26, AMBER); // handle knob
    return c.toPng();
  },
  pouring() {
    const c = canvas(960, 640, NIGHT).glow(DEEP, 0.6);
    c.rect(230, 180, 240, 210, SLATE); // tipped kettle
    c.rect(460, 330, 40, 150, CREAM); // the pour
    c.rect(430, 470, 220, 150, CREAM); // cup below
    c.rect(430, 470, 220, 24, AMBER); // the surface of the coffee
    return c.toPng();
  },
  cup() {
    const c = canvas(960, 640, NIGHT).glow(AMBER, 0.28);
    c.rect(340, 260, 280, 220, CREAM); // cup
    c.rect(340, 260, 280, 30, AMBER); // coffee
    c.rect(620, 310, 70, 90, CREAM); // handle
    c.rect(300, 480, 360, 26, SLATE); // saucer
    return c.toPng();
  },
  house() {
    const c = canvas(960, 640, NIGHT).glow(DEEP, 0.5);
    c.rect(280, 300, 400, 260, SLATE); // walls
    for (let i = 0; i < 200; i++) c.rect(280 + i, 300 - i / 2, 400 - 2 * i, 3, DEEP); // roof
    c.rect(430, 430, 100, 130, AMBER); // lit door
    c.rect(320, 350, 80, 70, CREAM); // window
    c.rect(560, 350, 80, 70, CREAM); // window
    return c.toPng();
  },
  table() {
    const c = canvas(960, 640, NIGHT).glow(AMBER, 0.22);
    c.rect(180, 380, 600, 40, SLATE); // table
    c.rect(220, 420, 30, 160, DEEP);
    c.rect(710, 420, 30, 160, DEEP);
    for (const x of [280, 430, 580]) c.disc(x + 40, 350, 44, CREAM); // plates
    return c.toPng();
  },
  garden() {
    const c = canvas(960, 640, NIGHT).glow(DEEP, 0.45);
    c.rect(0, 460, 960, 180, DEEP); // ground
    c.rect(455, 300, 34, 170, SLATE); // trunk
    c.disc(472, 250, 120, AMBER); // canopy, in autumn
    c.disc(250, 480, 40, SLATE);
    c.disc(720, 490, 32, SLATE);
    return c.toPng();
  },
};
