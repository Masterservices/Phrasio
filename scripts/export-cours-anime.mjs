// Copie les cours animés Russtudy (moteur Three.js, scènes, leçons, narration) dans Phrasio.
// Usage : node scripts/export-cours-anime.mjs <chemin-russtudy>
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2];
if (!src) throw new Error('chemin du dépôt Russtudy manquant');
const from = path.join(src, 'public/cours-anime');
const out = path.resolve('prototype/cours');
fs.rmSync(out, { recursive: true, force: true });

const copy = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
for (const dir of ['noyau', 'scenes', 'lecons'])
  for (const f of fs.readdirSync(path.join(from, dir))) copy(path.join(from, dir, f), path.join(out, dir, f));

// Le logo du gabarit devient celui de Phrasio.
const moteur = path.join(out, 'noyau/moteur.js');
fs.writeFileSync(moteur, fs.readFileSync(moteur, 'utf8')
  .replace('Rus<span class="s">Study</span><span class="d">.</span>', 'Phras<span class="s">io</span><span class="d">.</span>'));

// Données de chaque leçon : le fichier généré pose window.CoursAnimeLecons[id].
const lessons = [];
for (const f of fs.readdirSync(path.join(out, 'lecons')).sort()) {
  const window = {};
  new Function('window', fs.readFileSync(path.join(out, 'lecons', f), 'utf8'))(window);
  const [id, l] = Object.entries(window.CoursAnimeLecons)[0];
  const seed = path.join(src, 'supabase/seed/lessons', id);
  const audios = l.chapitres.map((c) => c.audio).filter(Boolean);
  const missing = audios.filter((a) => !fs.existsSync(path.join(seed, a)));
  if (missing.length) {
    console.log(`${id} : ignorée, ${missing.length}/${audios.length} audios absents`);
    fs.rmSync(path.join(out, 'lecons', f));
    continue;
  }
  for (const a of audios) copy(path.join(seed, a), path.join(out, 'audio', id, a));
  const thumb = path.join(seed, 'slide-01.webp');
  if (fs.existsSync(thumb)) copy(thumb, path.join(out, 'audio', id, 'slide-01.webp'));
  lessons.push({
    id, deck: id.split('/')[0], slug: id.split('/')[1], title: l.titre, scene: l.scene,
    minutes: l.duree, chapters: l.chapitres.length,
    thumb: fs.existsSync(thumb) ? `cours/audio/${id}/slide-01.webp` : null,
  });
  console.log(`${id} : ${l.chapitres.length} chapitres, scène ${l.scene}`);
}
fs.writeFileSync(path.join(out, 'lecons.json'), JSON.stringify(lessons, null, 1));

// Page qui joue une leçon : le banc d'essai Russtudy, audio rangé à côté.
fs.writeFileSync(path.join(out, 'lecon.html'), fs.readFileSync(path.join(from, 'apercu.html'), 'utf8')
  .replace('<title>Aperçu — cours animé</title>', '<title>Leçon animée — Phrasio</title>')
  .replace("baseAudio: p.get('audio') || ('audio/' + id + '/')", "baseAudio: 'audio/' + id + '/'"));
