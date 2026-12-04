// Exporte les parcours de shorts Russtudy (texte, audio horodaté, fonds) vers Phrasio.
// Usage : node scripts/export-russtudy.mjs <chemin-russtudy>
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2];
const out = path.resolve('prototype');
const read = (f) => fs.readFileSync(path.join(src, f), 'utf8');

// Évalue l'objet littéral d'un fichier TS de contenu (pas de logique, seulement des données).
function literal(file) {
  const code = read(file)
    .replace(/^import .*$/gm, '')
    .replace(/export const (\w+)(:[^=]+)?=/, 'return ')
    .replace(/\}\s*as const;?\s*$/m, '}')
    .replace(/export (interface|type)[\s\S]*?\n\}\n/g, '');
  return new Function(code)();
}
function generated(file, name) {
  const code = read(file);
  const start = code.indexOf(`export const ${name}`);
  const rest = code.slice(code.indexOf('=', start) + 1);
  const body = rest.slice(0, rest.search(/^\}/m) + 1);
  return new Function(`return ${body}`)();
}

const audio = generated('src/content/shorts/audio.generated.ts', 'SHORT_AUDIO');
const fonds = generated('src/content/shorts/fonds.generated.ts', 'SHORT_BACKGROUNDS');
const decks = [
  ['src/content/shorts/russe-a1.ts', 'fr'],
  ['src/content/shorts/francais-a1.ts', 'en'],
].map(([file, ui]) => {
  const d = literal(file);
  return {
    id: d.courseSlug, target: d.targetLang, ui, level: d.level, title: d.title.fr,
    shorts: d.shorts.map((s) => {
      const a = audio[`${d.courseSlug}/${s.id}`];
      if (!a) throw new Error(`audio manquant : ${s.id}`);
      return {
        id: s.id, theme: s.theme, key: s.key, keyMeaning: s.keyMeaning[ui], note: s.note[ui],
        pron: s.pron ?? null, bg: s.bg, lesson: s.lesson ?? null,
        audio: `media/${d.courseSlug}/${s.id}.mp3`, duration: a.duration,
        lines: s.lines.map((l, i) => ({ text: l.text, tr: l.translation[ui], t: a.lines[i] })),
      };
    }),
  };
});

const used = new Set(decks.flatMap((d) => d.shorts.map((s) => s.bg)));
const bgs = {};
for (const k of used) {
  const f = fonds[k];
  bgs[k] = { src: `media/fonds/${k}.webp`, color: f.color, credit: f.credit ?? null };
  fs.mkdirSync(path.join(out, 'media/fonds'), { recursive: true });
  fs.copyFileSync(path.join(src, 'public', f.src), path.join(out, bgs[k].src));
}
for (const d of decks) {
  fs.mkdirSync(path.join(out, 'media', d.id), { recursive: true });
  for (const s of d.shorts) fs.copyFileSync(path.join(src, 'public/elearning/shorts', d.id, `${s.id}.mp3`), path.join(out, s.audio));
}
fs.writeFileSync(path.join(out, 'data.json'), JSON.stringify({ decks, bgs }, null, 1));
console.log(decks.map((d) => `${d.id}: ${d.shorts.length} shorts`).join('\n'), `\nfonds: ${used.size}`);
