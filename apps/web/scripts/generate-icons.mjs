/**
 * One-off: cuts the icon artwork (icon-source.jpg) into the PNG sizes the manifest,
 * iOS and the browser tab need. Run `npm run icons` after replacing it, commit the output.
 *
 * The artwork is a neon frame on full-bleed black, 1024px square, with a wide black
 * margin around the frame.
 */
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const SOURCE = "icon-source.jpg";
const BG = "#000000";
/** Trimmed off each side so the frame fills the icon; its glow still fits. */
const TRIM = 52;

const rounded = (size, radius) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}"/></svg>`,
  );

const { width } = await sharp(SOURCE).metadata();
const side = width - 2 * TRIM;
const tight = await sharp(SOURCE)
  .extract({ left: TRIM, top: TRIM, width: side, height: side })
  .png()
  .toBuffer();

const targets = [
  { size: 192, out: "public/icon-192.png", from: tight },
  { size: 512, out: "public/icon-512.png", from: tight },
  { size: 180, out: "public/apple-touch-icon.png", from: tight },
  // Maskable: the launcher may cut a circle, so keep the artwork's own margin.
  { size: 192, out: "public/icon-maskable-192.png", from: SOURCE },
  { size: 512, out: "public/icon-maskable-512.png", from: SOURCE },
];

for (const { size, out, from } of targets) {
  await sharp(from).resize(size, size).flatten({ background: BG }).png().toFile(out);
  console.log(`wrote ${out} (${size}x${size})`);
}

// The browser tab: rounded, see-through corners.
const tab = await sharp(tight)
  .ensureAlpha()
  .composite([{ input: rounded(side, Math.round(side * 0.2)), blend: "dest-in" }])
  .png()
  .toBuffer();
await sharp(tab).resize(96, 96).png().toFile("public/favicon.png");
console.log("wrote public/favicon.png (96x96)");

// favicon.ico for browsers that ask for it: one 32px PNG in an ICO wrapper.
const png = await sharp(tab).resize(32, 32).png().toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // one image
header.writeUInt8(32, 6); // width
header.writeUInt8(32, 7); // height
header.writeUInt16LE(1, 10); // colour planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(22, 18); // offset of the image
writeFileSync("public/favicon.ico", Buffer.concat([header, png]));
console.log("wrote public/favicon.ico (32x32)");
