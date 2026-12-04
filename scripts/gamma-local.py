#!/usr/bin/env python3
"""Shorts « un mot, plusieurs phrases », au format de la file gamma, depuis les données locales.

Méthode gamma (laptop) : sous-titres YouTube → phrases complètes qui contiennent le mot →
juge IA → coupe exacte sur la voix → 5 à 8 extraits assemblés.
Ici, sans accès à YouTube : les phrases viennent des audios Russtudy, déjà horodatés
réplique par réplique (l'horodatage remplace l'alignement Vosk). Le format de sortie est
celui que le prototype lira pour les vrais clips gamma.

Chaque phrase passe deux fois : vitesse normale, puis ×0,8.

Usage : python3 scripts/gamma-local.py
Sortie : prototype/media/gamma/<lang>/<mot>.mp4 et prototype/media/gamma/manifest.json
"""
import json, subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PROTO = ROOT / "prototype"
OUT = PROTO / "media" / "gamma"
W, H, FPS = 720, 1280, 30
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
VIOLET, NUIT, JAUNE = (108, 75, 255), (18, 13, 36), (255, 216, 74)

WORDS = [
    {"deck": "russe-a1", "word": "спасибо", "slug": "spasibo", "meaning": "merci", "max": 4},
    {"deck": "russe-a1", "word": "пожалуйста", "slug": "pozhaluysta", "meaning": "s'il vous plaît · je vous en prie", "max": 4},
    {"deck": "francais-a1", "word": "s’il vous plaît", "slug": "s-il-vous-plait", "meaning": "please", "max": 4},
]
LEAD, TAIL, GAP = 0.12, 0.35, 0.5   # marge avant la phrase, après la phrase, silence entre extraits
SLOW = 0.8                          # vitesse de la deuxième écoute
CARD = 1.6                          # durée des cartes titre et fin


def font(path, size):
    return ImageFont.truetype(path, size)


def wrap(draw, text, f, maxw):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) <= maxw or not cur:
            cur = t
        else:
            lines.append(cur); cur = w
    return lines + ([cur] if cur else [])


def overlay(text, tr, key, n, total):
    """Calque transparent : en-tête, phrase avec le mot surligné, traduction."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    grad = Image.new("L", (W, H))
    gd = ImageDraw.Draw(grad)
    for y in range(H):
        gd.line([(0, y), (W, y)], fill=int(max(0, (y - H * 0.42) / (H * 0.58)) ** 1.4 * 215))
    im.paste((10, 7, 22, 255), (0, 0, W, H), grad)
    d = ImageDraw.Draw(im)
    fh = font(FONT_B, 26)
    chip = f"{key}  ·  {n}/{total}"
    cw = d.textlength(chip, font=fh)
    d.rounded_rectangle((40, 60, 80 + cw, 112), 26, fill=(255, 255, 255, 46))
    d.text((60, 70), chip, font=fh, fill="white")
    for i in range(total):
        x0 = W - 40 - (total - i) * 34
        d.rounded_rectangle((x0, 80, x0 + 26, 88), 4, fill=JAUNE + (255,) if i < n else (255, 255, 255, 70))
    f = font(FONT_B, 58)
    lines = wrap(d, text, f, W - 120)
    y = H - 330 - (len(lines) - 1) * 72
    ki, k = text.lower().find(key.lower()), key
    pos = 0
    for ln in lines:
        start = text.find(ln, pos); pos = start + len(ln)
        a = max(ki, start) - start if ki >= 0 else 0
        b = min(ki + len(k), start + len(ln)) - start if ki >= 0 else 0
        if a < b:
            xa, xb = 60 + d.textlength(ln[:a], font=f), 60 + d.textlength(ln[:b], font=f)
            d.rounded_rectangle((xa - 8, y + 36, xb + 8, y + 72), 8, fill=VIOLET + (235,))
        d.text((62, y + 3), ln, font=f, fill=(0, 0, 0, 120))
        d.text((60, y), ln, font=f, fill="white")
        if a < b:
            d.text((60 + d.textlength(ln[:a], font=f), y), ln[a:b], font=f, fill=JAUNE)
        y += 72
    ft = font(FONT_B, 30)
    tw = d.textlength(tr, font=ft)
    d.rounded_rectangle((60, y + 18, 92 + tw, y + 76), 18, fill=(255, 255, 255, 240))
    d.text((76, y + 28), tr, font=ft, fill=NUIT)
    d.text((60, H - 90), "Phrasio · méthode gamma", font=font(FONT_R, 22), fill=(255, 255, 255, 150))
    return im


def card(bg_path, title, sub, small):
    """Carte plein écran : photo floutée sous un voile violet, et un titre."""
    bg = Image.open(bg_path).convert("RGB").resize((W, H)).filter(ImageFilter.GaussianBlur(18))
    im = Image.blend(bg, Image.new("RGB", (W, H), VIOLET), 0.62)
    d = ImageDraw.Draw(im)
    d.text((60, 420), small, font=font(FONT_B, 30), fill=JAUNE)
    f = font(FONT_B, 96 if len(title) < 12 else 66)
    y = 470
    for ln in wrap(d, title, f, W - 120):
        d.text((60, y), ln, font=f, fill="white"); y += f.size + 14
    fs = font(FONT_R, 36)
    for ln in wrap(d, sub, fs, W - 120):
        d.text((60, y + 20), ln, font=fs, fill=(235, 230, 255)); y += 48
    return im


def run(*a):
    r = subprocess.run(a, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    if r.returncode:
        raise SystemExit(r.stderr[-1500:])


ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "27", "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-b:a", "96k", "-ar", "44100", "-ac", "1"]


def segment(tmp, i, bg, ov_png, audio, t0, t1):
    """Un extrait : photo en mouvement lent + calque + audio coupé sur la phrase."""
    d0 = t1 - t0
    dur = d0 + GAP + d0 / SLOW + GAP   # écoute normale, puis écoute lente
    frames = int(dur * FPS) + 1
    out = tmp / f"s{i:02d}.mp4"
    run("ffmpeg", "-y", "-loop", "1", "-i", str(bg), "-i", str(ov_png),
        "-ss", f"{t0:.3f}", "-t", f"{t1 - t0:.3f}", "-i", str(audio),
        "-filter_complex",
        f"[0:v]scale={W * 2}:{H * 2},zoompan=z='1.04+0.06*on/{frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS}[b];"
        f"[b][1:v]overlay=0:0[v];[2:a]asplit[x][y];[x]apad=pad_dur={GAP}[n];[y]atempo={SLOW},apad=pad_dur={GAP}[l];[n][l]concat=n=2:v=0:a=1[a]",
        "-map", "[v]", "-map", "[a]", "-t", f"{dur:.3f}", "-r", str(FPS), *ENC, str(out))
    return out, dur


def still(tmp, name, img):
    png = tmp / f"{name}.png"; img.save(png)
    out = tmp / f"{name}.mp4"
    run("ffmpeg", "-y", "-loop", "1", "-i", str(png), "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
        "-t", str(CARD), "-r", str(FPS), *ENC, str(out))
    return out


def main():
    data = json.loads((PROTO / "data.json").read_text())
    decks = {d["id"]: d for d in data["decks"]}
    src = lambda key: PROTO / data["bgs"][key]["src"]
    manifest = []
    for spec in WORDS:
        deck, key = decks[spec["deck"]], spec["word"]
        found, seen = [], set()
        for s in deck["shorts"]:
            for i, l in enumerate(s["lines"]):
                if key.lower() in l["text"].lower() and l["text"] not in seen:
                    seen.add(l["text"]); found.append((s, i, l))
        found = found[: spec["max"]]
        if len(found) < 2:
            print("trop peu de phrases :", key); continue
        dest = OUT / deck["target"]; dest.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            parts = [still(tmp, "intro", card(src(found[0][0]["bg"]), key, spec["meaning"], f"Un mot · {len(found)} phrases"))]
            clock, clips = CARD, []
            for n, (s, i, l) in enumerate(found, 1):
                t0, t1 = max(0.0, l["t"][0] - LEAD), min(s["duration"], l["t"][1] + TAIL)
                ov = tmp / f"o{n:02d}.png"
                overlay(l["text"], l["tr"], key, n, len(found)).save(ov)
                seg, dur = segment(tmp, n, src(s["bg"]), ov, PROTO / s["audio"], t0, t1)
                parts.append(seg)
                clips.append({"t": [round(clock + (l["t"][0] - t0), 2), round(clock + (l["t"][1] - t0), 2)],
                              "slow": [round(clock + (t1 - t0) + GAP + (l["t"][0] - t0) / SLOW, 2), round(clock + (t1 - t0) + GAP + (l["t"][1] - t0) / SLOW, 2)],
                              "text": l["text"], "tr": l["tr"], "source": f"russtudy:{s['id']}#{i}"})
                clock += dur
            parts.append(still(tmp, "outro", card(src(found[-1][0]["bg"]), f"À toi : « {key} »",
                                                  "Redis la phrase que tu préfères, à voix haute.", "Parle")))
            (tmp / "list.txt").write_text("".join(f"file '{p}'\n" for p in parts))
            mp4 = dest / f"{spec['slug']}.mp4"
            run("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(tmp / "list.txt"), "-c", "copy", "-movflags", "+faststart", str(mp4))
        total = clock + CARD
        manifest.append({"word": key, "lang": deck["target"], "deck": spec["deck"], "meaning": spec["meaning"],
                         "video": str(mp4.relative_to(PROTO)), "duration": round(total, 2), "clips": clips})
        print(f"{key}: {len(clips)} phrases, {total:.1f} s, {mp4.stat().st_size // 1024} Ko")
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
