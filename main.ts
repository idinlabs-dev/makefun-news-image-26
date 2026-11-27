// News Image — 26 November 2026 (news-image-20261126).
//
// "THE DAILY WIRE" — a newspaper front page for Thursday 26 November 2026,
// drawn entirely in code: a 1024x1024 newsprint page (masthead, lead story,
// six labelled story panels, one-line news strip) rendered with a hand-built
// 5x7 bitmap font and a hand-written PNG encoder (zlib from Node stdlib).
// No network, no image files, no randomness, no timestamps — running this
// program twice writes byte-identical entry.png files.
//
// Every story on the page is a real event of 26 Nov 2026, labelled with its
// place and what happened: the US tariff proposal, the postponed Macy's
// Thanksgiving Parade, the Cairo tanker blast, the Kyiv strikes, the Gaza
// strikes, the Houthi attacks on Saudi Arabia, UK migration, the Bogor mine
// flood, and the US Q3 GDP revision. Sources are printed on the page.
//
// Run: `node main.ts` (writes /output/entry.png), or
// `MAKEFUN_OUTPUT_DIR=out node main.ts`.

import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;

// ---- palette: newsprint ----
const PAPER: RGB = [247, 243, 232];
const INK: RGB = [17, 17, 17];
const RED: RGB = [178, 34, 34];
const GREY: RGB = [110, 108, 100];
const LIGHTGREY: RGB = [220, 216, 204];
const SKY: RGB = [52, 66, 92];
const SKY2: RGB = [74, 92, 122];
const CLOUD: RGB = [214, 219, 228];
const RAIN: RGB = [150, 168, 196];
const TEAL: RGB = [42, 140, 140];
const SAND: RGB = [201, 169, 92];
const BLUE: RGB = [38, 84, 150];
const YELLOW: RGB = [232, 190, 60];
const ORANGE: RGB = [224, 110, 30];
const GREEN: RGB = [70, 130, 80];
const WHITE: RGB = [255, 255, 255];

type RGB = [number, number, number];

// ---- 5x7 bitmap font (uppercase, digits, punctuation) ----
// Each glyph is 7 rows of 5 bits, "1" = ink.
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  ":": ["00000", "01100", "00000", "00000", "00000", "01100", "00000"],
  ";": ["00000", "01100", "00000", "01100", "00100", "01000", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
};

// ---- raster canvas ----
const px = new Uint8Array(W * H * 3);

function fill(c: RGB): void {
  for (let i = 0; i < W * H; i++) {
    px[i * 3] = c[0];
    px[i * 3 + 1] = c[1];
    px[i * 3 + 2] = c[2];
  }
}

function setPix(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setPix(xx, yy, c);
  }
}

function frame(x: number, y: number, w: number, h: number, c: RGB, t = 1): void {
  rect(x, y, w, t, c);
  rect(x, y + h - t, w, t, c);
  rect(x, y, t, h, c);
  rect(x + w - t, y, t, h, c);
}

function hline(x: number, y: number, w: number, c: RGB, t = 1): void {
  rect(x, y, w, t, c);
}

function line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (let n = 0; n < 4000; n++) {
    setPix(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
  for (let y = -ry; y <= ry; y++) {
    const t = 1 - (y * y) / (ry * ry);
    if (t < 0) continue;
    const dx = Math.floor(rx * Math.sqrt(t));
    for (let x = -dx; x <= dx; x++) setPix(cx + x, cy + y, c);
  }
}

function circle(cx: number, cy: number, r: number, c: RGB): void {
  ellipse(cx, cy, r, r, c);
}

function triangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
  const minX = Math.min(x0, x1, x2);
  const maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2);
  const maxY = Math.max(y0, y1, y2);
  const d = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
  if (d === 0) return;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const a = ((x1 - x) * (y2 - y) - (y1 - y) * (x2 - x)) / d;
      const b = ((x2 - x) * (y0 - y) - (y2 - y) * (x0 - x)) / d;
      const g = 1 - a - b;
      if (a >= 0 && b >= 0 && g >= 0) setPix(x, y, c);
    }
  }
}

// ---- text ----
function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}

function drawText(s: string, x: number, y: number, scale: number, c: RGB): void {
  const up = s.toUpperCase();
  let cx = x;
  for (const ch of up) {
    const g = FONT[ch] ?? FONT[" "];
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (g[r][col] === "1") {
          rect(cx + col * scale, y + r * scale, scale, scale, c);
        }
      }
    }
    cx += 6 * scale;
  }
}

function drawCentered(s: string, cx: number, y: number, scale: number, c: RGB): void {
  drawText(s, cx - Math.floor(textWidth(s, scale) / 2), y, scale, c);
}

// Wrap text into lines that fit maxW at the given scale.
function wrap(s: string, scale: number, maxW: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? cur + " " + w : w;
    if (textWidth(test, scale) <= maxW) {
      cur = test;
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawLines(lines: string[], x: number, y: number, scale: number, c: RGB, lh?: number): number {
  const step = lh ?? 9 * scale;
  let yy = y;
  for (const l of lines) {
    drawText(l, x, yy, scale, c);
    yy += step;
  }
  return yy;
}

// ---- PNG encoder (stdlib zlib, deterministic) ----
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}

function encodePNG(): Buffer {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // truecolour RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  // Raw scanlines: one filter byte (0 = none) per row, then RGB bytes.
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

// ---- page drawing ----
const M = 28; // outer margin
const CW = W - 2 * M; // 968

function drawMasthead(): void {
  drawText("EST. 1924", M, 34, 2, GREY);
  drawText("THURSDAY EDITION", W - M - textWidth("THURSDAY EDITION", 2), 34, 2, GREY);
  drawCentered("THE DAILY WIRE", W / 2, 30, 6, INK);
  drawCentered("THURSDAY 26 NOVEMBER 2026", W / 2, 92, 3, RED);
  hline(M, 128, CW, INK, 4);
  hline(M, 136, CW, INK, 1);
}

// Storm-sky parade illustration (lead).
function drawParadeScene(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  // clouds
  ellipse(x + 90, y + 34, 78, 20, CLOUD);
  ellipse(x + 300, y + 22, 96, 18, CLOUD);
  ellipse(x + 500, y + 40, 84, 20, CLOUD);
  ellipse(x + 180, y + 60, 60, 14, SKY2);
  ellipse(x + 420, y + 66, 66, 14, SKY2);
  // rain
  for (let i = 0; i < 46; i++) {
    const rx = x + 12 + ((i * 53) % (w - 24));
    const ry = y + 12 + ((i * 37) % (h - 60));
    line(rx, ry, rx - 6, ry + 16, RAIN);
  }
  // buildings at the bottom
  const bw = [64, 46, 78, 52, 70, 58, 84];
  let bx = x;
  const base = y + h;
  for (let i = 0; i < bw.length; i++) {
    const bh = 34 + ((i * 23) % 30);
    rect(bx, base - bh, bw[i] - 4, bh, INK);
    bx += bw[i];
    if (bx > x + w) break;
  }
  // three parade balloons with baskets
  const balloons: Array<[number, number, number, number, RGB]> = [
    [x + 130, y + 108, 52, 66, RED],
    [x + 320, y + 88, 58, 74, BLUE],
    [x + 500, y + 118, 48, 60, YELLOW],
  ];
  for (const [cx, cy, rx, ry, col] of balloons) {
    ellipse(cx, cy, rx, ry, col);
    ellipse(cx - 18, cy - 8, 16, 22, col);
    ellipse(cx + 18, cy - 8, 16, 22, col);
    line(cx - 20, cy + ry - 6, cx - 8, cy + ry + 26, WHITE);
    line(cx + 20, cy + ry - 6, cx + 8, cy + ry + 26, WHITE);
    line(cx, cy + ry - 2, cx, cy + ry + 26, WHITE);
    rect(cx - 12, cy + ry + 26, 24, 14, SAND);
  }
}

// Cargo-ship / containers illustration (tariffs panel).
function drawShipScene(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, PAPER);
  rect(x, y + h - 64, w, 64, TEAL); // sea
  for (let i = 0; i < 8; i++) {
    line(x + 8 + i * 40, y + h - 52 + (i % 2) * 8, x + 30 + i * 40, y + h - 52 + (i % 2) * 8, WHITE);
  }
  // hull
  const hx = x + 18;
  const hy = y + h - 96;
  rect(hx, hy, w - 36, 34, INK);
  triangle(hx + w - 36, hy, hx + w - 8, hy + 17, hx + w - 36, hy + 34, INK);
  // containers
  const cols: RGB[] = [RED, BLUE, YELLOW, GREEN, ORANGE, TEAL];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      rect(hx + 10 + c * 68, hy - 30 - r * 32, 62, 28, cols[(r * 4 + c) % cols.length]);
      frame(hx + 10 + c * 68, hy - 30 - r * 32, 62, 28, INK, 2);
    }
  }
  // crane
  line(x + w - 30, y + 8, x + w - 30, y + h - 96, GREY);
  line(x + w - 30, y + 8, x + 40, y + 8, GREY);
  line(x + 60, y + 8, x + 60, y + 40, GREY);
  rect(x + 44, y + 40, 32, 20, SAND);
}

// One small story panel in the grid.
function drawPanel(
  x: number,
  y: number,
  w: number,
  h: number,
  kicker: string,
  headline: string,
  body: string,
  icon: (ix: number, iy: number, iw: number, ih: number) => void,
): void {
  frame(x, y, w, h, INK, 2);
  const iw = w - 16;
  const ih = 56;
  icon(x + 8, y + 8, iw, ih);
  drawText(kicker, x + 10, y + 68, 2, RED);
  const hl = wrap(headline, 3, w - 20);
  let yy = drawLines(hl, x + 10, y + 84, 3, INK, 24);
  const bl = wrap(body, 2, w - 20);
  drawLines(bl, x + 10, yy + 2, 2, GREY, 15);
}

// ---- icons for the six panels ----
function iconBlast(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SAND);
  rect(x, y + h - 18, w, 18, GREY);
  rect(x + 18, y + h - 34, 64, 16, INK); // tanker
  circle(x + 34, y + h - 12, 7, INK);
  circle(x + 66, y + h - 12, 7, INK);
  // explosion burst
  const cx = x + w - 62;
  const cy = y + 26;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    triangle(
      cx, cy,
      cx + Math.cos(a) * 34, cy + Math.sin(a) * 34,
      cx + Math.cos(a + 0.35) * 14, cy + Math.sin(a + 0.35) * 14,
      ORANGE,
    );
  }
  circle(cx, cy, 12, YELLOW);
}

function iconKyiv(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  rect(x + 20, y + 18, 54, h - 18, INK);
  rect(x + 92, y + 30, 44, h - 30, INK);
  rect(x + 152, y + 12, 60, h - 12, INK);
  rect(x + 228, y + 34, 40, h - 34, INK);
  circle(x + 190, y + 14, 10, CLOUD);
  circle(x + 206, y + 8, 12, CLOUD);
  circle(x + 222, y + 16, 9, CLOUD);
  // drone
  const dx = x + w - 40;
  const dy = y + 16;
  line(dx - 10, dy - 6, dx + 10, dy + 6, WHITE);
  line(dx - 10, dy + 6, dx + 10, dy - 6, WHITE);
  circle(dx, dy, 3, RED);
}

function iconGaza(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, LIGHTGREY);
  rect(x + 24, y + 20, 70, h - 20, GREY);
  rect(x + 110, y + 34, 60, h - 34, GREY);
  // rubble
  triangle(x + 190, y + h, x + 220, y + h - 34, x + 252, y + h, INK);
  triangle(x + 226, y + h, x + 250, y + h - 22, x + 276, y + h, GREY);
  // smoke
  circle(x + 60, y + 12, 10, WHITE);
  circle(x + 76, y + 6, 12, WHITE);
  circle(x + 140, y + 22, 9, WHITE);
}

function iconSaudi(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY2);
  rect(x, y + h - 16, w, 16, INK);
  // refinery towers
  for (const tx of [36, 96, 156]) {
    rect(x + tx, y + 18, 18, h - 34, INK);
    triangle(x + tx - 3, y + 18, x + tx + 9, y + 2, x + tx + 21, y + 18, ORANGE);
    circle(x + tx + 9, y + 26, 4, YELLOW);
  }
  // dome
  ellipse(x + w - 46, y + h - 16, 30, 22, SAND);
  // intercepted missile streak
  line(x + w - 90, y + 10, x + w - 30, y + 34, WHITE);
  circle(x + w - 28, y + 36, 4, RED);
}

function iconUK(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, WHITE);
  frame(x, y, w, h, LIGHTGREY, 1);
  // falling bars
  const bars = [52, 42, 30, 18];
  for (let i = 0; i < bars.length; i++) {
    rect(x + 24 + i * 62, y + h - 10 - bars[i], 40, bars[i], i === 3 ? RED : BLUE);
  }
  line(x + 16, y + 10, x + w - 16, y + h - 26, RED);
  triangle(x + w - 16, y + h - 26, x + w - 30, y + h - 26, x + w - 16, y + h - 14, RED);
}

function iconBogor(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  // mountain
  triangle(x + 30, y + h, x + 110, y + 8, x + 190, y + h, GREEN);
  triangle(x + 150, y + h, x + 220, y + 22, x + 280, y + h, INK);
  // flood waves
  for (let r = 0; r < 3; r++) {
    const yy = y + h - 26 + r * 9;
    for (let xx = x + 6; xx < x + w - 30; xx += 34) {
      line(xx, yy, xx + 16, yy - 5, WHITE);
      line(xx + 16, yy - 5, xx + 32, yy, WHITE);
    }
  }
  // rain
  for (let i = 0; i < 10; i++) {
    const rx = x + 20 + i * 28;
    line(rx, y + 6, rx - 4, y + 18, RAIN);
  }
}

// ---- the front page ----
function drawPage(): void {
  fill(PAPER);
  drawMasthead();

  // Lead row: parade (left, wide) + tariffs (right).
  const leadY = 152;
  const leadH = 400;
  const leadW = 612;
  const rightX = M + leadW + 16;
  const rightW = W - M - rightX;

  frame(M, leadY, leadW, leadH, INK, 2);
  drawParadeScene(M + 2, leadY + 2, leadW - 4, 226);
  drawText("NEW YORK", M + 12, leadY + 240, 2, RED);
  drawLines(wrap("PARADE POSTPONED", 5, leadW - 24), M + 12, leadY + 260, 5, INK, 44);
  drawLines(
    wrap("MACY'S THANKSGIVING PARADE MOVED TO SATURDAY, THE FIRST DELAY IN 100 YEARS, AS A STORM CUTS POWER TO 900,000 AND DELAYS 2,000 FLIGHTS", 2, leadW - 24),
    M + 12,
    leadY + 316,
    2,
    INK,
    17,
  );

  frame(rightX, leadY, rightW, leadH, INK, 2);
  drawShipScene(rightX + 2, leadY + 2, rightW - 4, 150);
  drawText("WASHINGTON", rightX + 12, leadY + 164, 2, RED);
  drawLines(wrap("TARIFFS HIT 14 ECONOMIES", 4, rightW - 24), rightX + 12, leadY + 184, 4, INK, 36);
  drawLines(
    wrap("US PROPOSES NEW TARIFFS CAPPED AT 20 PER CENT. CHINA, THE EU AND BRAZIL PUSH BACK.", 2, rightW - 24),
    rightX + 12,
    leadY + 264,
    2,
    INK,
    17,
  );
  hline(rightX + 12, leadY + 348, rightW - 24, LIGHTGREY, 1);
  drawLines(
    wrap("MARKETS BRACE FOR A TRADE FIGHT ON EVERY CONTINENT.", 2, rightW - 24),
    rightX + 12,
    leadY + 360,
    2,
    GREY,
    17,
  );

  // Grid: six stories, 3 x 2.
  const gridY = 576;
  const gap = 16;
  const pw = Math.floor((CW - 2 * gap) / 3);
  const ph = 180;
  const panels: Array<[string, string, string, (x: number, y: number, w: number, h: number) => void]> = [
    ["CAIRO, EGYPT", "TANKER BLAST KILLS 31", "FUEL TANKER EXPLODES ON THE RING ROAD IN GIZA", iconBlast],
    ["KYIV, UKRAINE", "KYIV HIT: 7 WOUNDED", "MISSILES AND 113 DRONES IN AN OVERNIGHT ATTACK", iconKyiv],
    ["GAZA", "GAZA STRIKES KILL 9", "DEIR AL-BALAH HIT FOR A THIRD NIGHT DESPITE CEASEFIRE", iconGaza],
    ["SAUDI ARABIA", "HOUTHIS STRIKE SAUDI PORT", "JAZAN REFINERY HIT AS MISSILES OVER RIYADH ARE DOWNED", iconSaudi],
    ["LONDON", "UK MIGRATION FALLS TO 77,000", "LOWEST SINCE 1997 OUTSIDE THE PANDEMIC YEARS", iconUK],
    ["BOGOR, INDONESIA", "MINE FLOOD: 13 DEAD", "ILLEGAL GOLD MINE FLOODED AS 13 REMAIN MISSING", iconBogor],
  ];
  for (let i = 0; i < panels.length; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const [kicker, headline, body, icon] = panels[i];
    drawPanel(M + col * (pw + gap), gridY + row * (ph + gap), pw, ph, kicker, headline, body, icon);
  }

  // Bottom news strip.
  const stripY = gridY + 2 * ph + gap + 12;
  hline(M, stripY, CW, INK, 2);
  drawCentered("ALSO: US ECONOMY GREW 4.3% IN Q3 AFTER REVISION", W / 2, stripY + 12, 2, INK);
  hline(M, stripY + 34, CW, INK, 1);
  drawCentered("SOURCES: WIRE REPORTS AND OFFICIAL STATEMENTS, 26 NOVEMBER 2026", W / 2, stripY + 44, 2, GREY);
}

// ---- entrypoint ----
function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  drawPage();
  const png = encodePNG();
  const outPath = join(outDir, "entry.png");
  writeFileSync(outPath, png);
  console.log(
    `THE DAILY WIRE — Thursday 26 November 2026: entry.png written to ${outPath} (${png.length} bytes, ${W}x${H}, 10 stories)`,
  );
}

main();
