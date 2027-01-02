// Picture study sheet: makes an A4 PDF with each picture, word, definition and sentence.
// It writes the PDF itself, so the game doesn't need an extra library, and the text can be
// selected, searched and translated.
import { PICTURE_LEVELS } from "../data/pictures.js";

const W = 595, H = 842, M = 42;           // A4 page and margin, in points
const ROW = 92, GAP = 7, TOP = 104;      // one word per row
const PIC = { w: 124, h: 78 };
const INK = "0.08 0.09 0.24", CREAM = "1 0.96 0.87", SUN = "1 0.81 0.28";

// PDF text uses an older character set, so curly quotes and dashes need their own codes
const SPECIAL = { "‘": 145, "’": 146, "“": 147, "”": 148, "–": 150, "—": 151, "…": 133, "•": 149 };
const pdfText = (s) => "(" + [...s].map(ch => {
  const c = SPECIAL[ch] || ch.charCodeAt(0);
  if (c > 255) return "?";
  return c > 126 || "()\\".includes(ch) ? "\\" + c.toString(8).padStart(3, "0") : ch;
}).join("") + ") Tj";

const FONTS = { F1: "Helvetica", F2: "Helvetica-Bold", F3: "Helvetica-Oblique" };
const CSS = { F1: "", F2: "bold ", F3: "italic " };
const measure = document.createElement("canvas").getContext("2d");
const widthOf = (s, font, size) => { measure.font = `${CSS[font]}${size}px Helvetica, Arial, sans-serif`; return measure.measureText(s).width * 1.03; };
const wrap = (s, font, size, max) => s.split(/\s+/).reduce((lines, word) => {
  const next = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
  if (lines.length && widthOf(next, font, size) <= max) lines[lines.length - 1] = next; else lines.push(word);
  return lines;
}, []);

const loadImage = (src) => new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });

// The same close-up that students see in the game, as a JPEG
async function closeUp(photo, { view: [x, y, w, h], outline, marked }) {
  const k = Math.min(2, 560 / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const g = c.getContext("2d");
  g.setTransform(k, 0, 0, k, -x * k, -y * k);
  g.drawImage(photo, 0, 0);
  if (marked) {
    g.fillStyle = "rgba(15,18,38,.5)";
    g.fill(new Path2D(`M${x} ${y}h${w}v${h}h${-w}z${outline}`), "evenodd");
    g.strokeStyle = "#ffce47"; g.lineWidth = Math.max(w, h) / 45;
    g.stroke(new Path2D(outline));
  }
  const blob = await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.88));
  return { w: c.width, h: c.height, data: new Uint8Array(await blob.arrayBuffer()) };
}

// shapeOf comes from Picture.jsx, so the PDF and the game always show the same picture
export async function makeStudySheet({ level, missed = [], shapeOf }) {
  const { label, photo, words } = PICTURE_LEVELS[level];
  const isMissed = (w) => missed.includes(w.word);
  const list = [...words.filter(isMissed), ...words.filter(w => !isMissed(w))];
  const img = await loadImage(photo);
  const pics = [];
  for (const w of list) pics.push(await closeUp(img, shapeOf(w)));

  const perPage = Math.floor((H - TOP - M + GAP) / (ROW + GAP));
  const pages = [];
  for (let i = 0; i < list.length; i += perPage) pages.push(list.slice(i, i + perPage));
  const text = (s, x, y, font, size) => `BT /${font} ${size} Tf ${INK} rg 1 0 0 1 ${x.toFixed(1)} ${(H - y).toFixed(1)} Tm ${pdfText(s)} ET\n`;
  const box = (x, y, w, h, colour) => `${colour} rg ${x} ${H - y - h} ${w} ${h} re f\n`;

  const contents = pages.map((rows, p) => {
    let out = box(0, 0, W, 12, SUN) + text(label, M, 54, "F2", 22)
      + text(`English Arena  •  Picture study sheet  •  ${words.length} words`, M, 75, "F1", 11);
    if (missed.length && p === 0) out += text("Start with the words marked “Practise this one”.", M, 92, "F3", 10.5);
    rows.forEach((w, r) => {
      const n = p * perPage + r, y = TOP + r * (ROW + GAP), pic = pics[n];
      const k = Math.min(PIC.w / pic.w, PIC.h / pic.h), pw = pic.w * k, ph = pic.h * k;
      out += box(M, y, W - 2 * M, ROW, CREAM);
      out += `q ${pw.toFixed(2)} 0 0 ${ph.toFixed(2)} ${(M + 10 + (PIC.w - pw) / 2).toFixed(2)} ${(H - y - ROW / 2 - ph / 2).toFixed(2)} cm /P${n} Do Q\n`;
      const x = M + PIC.w + 26, max = W - M - 12 - x;
      const name = w.also ? `${w.word} (or ${w.also})` : w.word;
      const def = wrap(w.def, "F1", 12, max), eg = wrap(w.eg, "F3", 12, max);
      let ty = y + (ROW - (20 + (def.length + eg.length) * 15 + 4)) / 2 + 15;
      out += text(name, x, ty, "F2", 16);
      if (isMissed(w)) {
        const tag = "Practise this one", tw = widthOf(tag, "F2", 9) + 12, tx = W - M - 10 - tw;
        out += box(tx, y + 8, tw, 16, SUN) + text(tag, tx + 6, y + 19.5, "F2", 9);
      }
      ty += 19;
      for (const l of def) { out += text(l, x, ty, "F1", 12); ty += 15; }
      ty += 4;
      for (const l of eg) { out += text(l, x, ty, "F3", 12); ty += 15; }
    });
    return out + text(`Page ${p + 1} of ${pages.length}`, W - M - 55, H - 20, "F1", 9);
  });

  // Put the file together: each part is a numbered object, and the list at the end says where each one starts
  const enc = (s) => Uint8Array.from(s, c => c.charCodeAt(0));
  const chunks = [enc("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n")], starts = [];
  let size = chunks[0].length;
  const add = (...parts) => parts.forEach(p => { const b = typeof p === "string" ? enc(p) : p; chunks.push(b); size += b.length; });
  const object = (...parts) => { starts.push(size); add(`${starts.length} 0 obj\n`, ...parts, "\nendobj\n"); };
  const firstPic = 7, firstPage = firstPic + pics.length; // 1 catalogue, 2 page list, 3-5 fonts, 6 title
  object("<< /Type /Catalog /Pages 2 0 R /Lang (en-AU) >>");
  object(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, p) => `${firstPage + p * 2} 0 R`).join(" ")}] >>`);
  for (const f of Object.values(FONTS)) object(`<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`);
  object(`<< /Title ${pdfText(label + " - Picture study sheet").slice(0, -3)} /Creator (English Arena) >>`);
  for (const pic of pics) object(`<< /Type /XObject /Subtype /Image /Width ${pic.w} /Height ${pic.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pic.data.length} >>\nstream\n`, pic.data, "\nendstream");
  contents.forEach((c, p) => {
    const mine = pages[p].map((_, r) => p * perPage + r).map(n => `/P${n} ${firstPic + n} 0 R`).join(" ");
    object(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> /XObject << ${mine} >> >> /Contents ${firstPage + p * 2 + 1} 0 R >>`);
    object(`<< /Length ${c.length} >>\nstream\n${c}endstream`);
  });
  const table = size;
  add(`xref\n0 ${starts.length + 1}\n0000000000 65535 f \n${starts.map(s => `${String(s).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${starts.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${table}\n%%EOF\n`);
  return new Blob(chunks, { type: "application/pdf" });
}
