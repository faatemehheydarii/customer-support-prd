// Generates simple illustrated sample product images (public/products/<code>.svg) from the seed data.
// Synthetic pictures for the demo store; real photos come later through the store panel upload.
const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const data = JSON.parse(readFileSync(join(__dirname, "..", "prisma", "seed", "data.json"), "utf8"));
const COLORS = { "مشکی": "#2b2b2b", "کرم": "#e8dcc4", "سرمه‌ای": "#26324f", "آبی": "#3b6ea8", "آبی روشن": "#8db4d9", "زیتونی": "#6b7046", "سفید": "#f4f4f2", "صورتی": "#e7a9b8", "طوسی": "#8f9497" };
const BG = ["#eef3f2", "#f3efe9", "#eef0f5", "#f2eef0"];
const SHAPES = {
  "مانتو": 'M118 40 L150 28 L182 40 L222 70 L206 104 L190 96 L196 268 L104 268 L110 96 L94 104 L78 70 Z M150 28 L150 268',
  "شلوار": 'M104 40 L196 40 L204 268 L162 268 L150 120 L138 268 L96 268 Z',
  "شال و روسری": 'M66 96 Q150 56 234 96 L150 258 Z M150 96 L150 258',
};
data.products.forEach((p, i) => {
  const color = COLORS[p.variants[0]?.color] ?? "#888";
  const cat = p.attributes["دسته"]?.[0] ?? "مانتو";
  const d = SHAPES[cat] ?? SHAPES["مانتو"];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="600" height="600">
<rect width="300" height="300" fill="${BG[i % BG.length]}"/>
<ellipse cx="150" cy="276" rx="86" ry="8" fill="#000" opacity="0.06"/>
<path d="${d}" fill="${color}" stroke="#00000033" stroke-width="2" stroke-linejoin="round"/>
</svg>
`;
  writeFileSync(join(__dirname, "..", "public", "products", `${p.code}.svg`), svg);
});
console.log(`${data.products.length} images`);
