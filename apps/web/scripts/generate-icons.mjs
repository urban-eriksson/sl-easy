/**
 * One-off: cuts the icon artwork (icon-source.jpg) into the PNG sizes the manifest,
 * iOS and the browser tab need. Run `npm run icons` after replacing it, commit the output.
 *
 * The artwork is 1024px square: "SL" on black, with a pink glow along the edges.
 * It is cut snug around the letters so they fill the icon.
 */
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const SOURCE = "icon-source.jpg";
const BG = "#000000";
/** The square around the letters (they span x 206-800, y 268-724): about 78 % wide. */
const CROP = { left: 123, top: 116, width: 760, height: 760 };

const rounded = (size, radius) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}"/></svg>`,
  );

const side = CROP.width;
const tight = await sharp(SOURCE).extract(CROP).png().toBuffer();

const targets = [
  { size: 192, out: "public/icon-192.png", from: tight },
  { size: 512, out: "public/icon-512.png", from: tight },
  { size: 180, out: "public/apple-touch-icon.png", from: tight },
  // Maskable: the launcher may cut a circle, so the letters keep the artwork's own margin.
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
