/* Genera lite/lecciones.json con las lecciones de Aprendemos (texto puro) para leerlas sin conexión.
   Uso:  node tools/build-lite.js */
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../js/aprendemos.js", "utf8");
const a = src.indexOf("const SEED_ARTICLES = [");
const start = src.indexOf("[", a);
let depth = 0, end = start, inStr = null, esc = false;
for (let i = start; i < src.length; i++) {
  const ch = src[i];
  if (inStr) { if (esc) { esc = false; } else if (ch === "\\") { esc = true; } else if (ch === inStr) { inStr = null; } continue; }
  if (ch === '"' || ch === "'" || ch === "`") { inStr = ch; continue; }
  if (ch === "[") { depth++; } else if (ch === "]") { depth--; if (depth === 0) { end = i + 1; break; } }
}
const arr = new Function("return " + src.slice(start, end))();
const out = arr.map((x) => ({ id: x.id, t: x.title, c: x.category, s: x.summary, b: x.body }));
fs.writeFileSync(__dirname + "/../lite/lecciones.json", JSON.stringify(out));
console.log(out.length + " lecciones →", fs.statSync(__dirname + "/../lite/lecciones.json").size, "bytes");
