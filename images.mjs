import sharp from "sharp";
import fs from "node:fs";
fs.mkdirSync("public", { recursive: true });
for (let i = 0; i < 12; i++) {
  let path = "art/" + i + ".png";
  let { width: w, height: h } = await sharp(path).metadata();
  console.log(i, w, h);
  let c = i < 5 ? 1 : i === 11 ? 3 : 4,
    r = i < 5 ? 1 : 2,
    width = Math.floor(w / c),
    height = Math.floor(h / r);
  for (let j = 0; j < c * r; j++) {
    let name =
      i < 5 ? "scene" + i : i === 11 ? "texture" + j : String((i - 5) * 8 + j);
    let im = sharp(path).extract({
      left: (j % c) * width,
      top: Math.floor(j / c) * height,
      width,
      height,
    });
    await im
      .clone()
      .resize({ width: i < 3 ? 1920 : 800, withoutEnlargement: true })
      .webp({ quality: 85 })
      .toFile("public/" + name + ".webp");
    if (i < 3)
      await im
        .resize(800)
        .webp()
        .toFile("public/mobile" + i + ".webp");
  }
}
