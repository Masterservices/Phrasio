# Phrasio — concept

Le short qui vous répond. Chaque phrase vit dans une scène. La scène attend votre réponse.

## 1. Problème

1. Un short classique se regarde. Il ne demande rien. L'élève oublie la phrase.
2. Une vidéo produite coûte cher. Une vidéo ne change pas selon la réponse de l'élève.
3. Une photo fixe avec un audio (Russtudy, version actuelle) est légère. Elle est aussi plate.

## 2. Idée

1. La photo devient une scène WebGL vivante : profondeur, parallaxe, lumière qui suit la voix.
2. Le texte s'allume mot à mot, sur l'horodatage réel de l'audio.
3. La scène réagit. Bonne réponse : elle s'éclaire. Mauvaise réponse : elle se trouble.
4. Chaque short suit la même boucle en 4 temps : **Regarde → Comprends → Réutilise → Parle**.
5. Chaque expression apprise entre dans un calendrier de révision espacée. La carte garde sa scène. L'image aide la mémoire.

## 3. Sources de contenu

| Source | Lieu | Contenu | Rôle dans Phrasio |
|---|---|---|---|
| Shorts Russtudy | dépôt `Russtudy`, `public/elearning/shorts` | 50 MP3 (voix du cours), horodatage par réplique, 17 photos 576 × 1024 | Voix modèle, propre et lente. Utilisé dans le prototype. |
| File « gamma » | laptop `oussama-s550cb` | Par mot fréquent : 8 extraits YouTube validés par un juge IA, short de 33 à 40 s (140 prêts, 71 fr, 69 ru) | Voix réelles, accents variés. Étape « Entends-le partout ». |
| Cours animé Russtudy | dépôt `Russtudy`, `public/cours-anime` + narration dans `supabase/seed/lessons` | Moteur Three.js, scènes `alphabet`, `bouche`, `cadran`, `carte`, `grille`, 6 leçons, 82 chapitres narrés | Intégré : `prototype/cours/`. Bouton « Leçon » sur 44 shorts, liste dans l'onglet Scènes. |
| Exemples gamma locaux | `prototype/media/gamma/` | 3 shorts « un mot, plusieurs phrases » (спасибо, пожалуйста, s'il vous plaît), faits par `scripts/gamma-local.py` à partir des audios Russtudy | Démonstration du format gamma en attendant les clips YouTube du laptop. |
| Vidéos `public/videos`, `public/assets/video` | dépôt `Russtudy` | Promotion, partenaires | Hors e-learning. Non utilisées. |

## 4. Leçon animée (12 à 18 min)

1. Un seul objet 3D reste à l'écran pendant toute la leçon. Chaque chapitre le transforme : la bouche articule un son, l'alphabet se réorganise, la carte trace le chemin d'une conversation, le cadran lit l'heure, la grille se remplit.
2. La voix du cours dit chaque chapitre. Les sous-titres s'allument mot à mot. Les mots clés sortent de l'objet.
3. La leçon donne le cadre. Les shorts liés donnent ensuite la répétition courte. La révision espacée fixe la mémoire.
4. Ordre conseillé : leçon animée → shorts de la leçon → scène à compléter → révision.
5. Les leçons du Français A1 ont une interface en russe : elles visent des russophones.

## 5. Parcours d'un short (25 à 60 s)

1. **Regarde.** La scène s'ouvre par un fondu en bruit. La voix du cours dit la phrase. Les mots s'allument.
2. **Comprends.** La traduction apparaît. L'élève touche l'expression clé. Il lit le sens, la note d'usage, la prononciation.
3. **Réutilise.** Une question à 3 choix. Juste : +10 XP, la scène s'éclaire. Faux : la scène se trouble, l'élève réessaie.
4. **Entends-le partout** (étape cible, données gamma). 2 à 3 extraits YouTube du même mot défilent dans la même scène, en texture vidéo WebGL.
5. **Parle.** Écoute à 70 % de la vitesse. L'élève redit la phrase. La carte entre dans le carnet.

## 6. Scènes à compléter

1. Un dialogue devient une scène jouable.
2. Avant chaque réplique de l'élève, la scène s'arrête. L'élève lit la traduction. Il choisit la phrase juste parmi 3.
3. La bonne réplique joue alors avec la vraie voix.
4. Les shorts d'un même thème forment aussi une scène : « Au café », « Se présenter ». La scène change de lieu à chaque réplique.
5. Le score retenu : répliques justes du premier coup.

## 7. Révision espacée

1. Paliers : 15 min, 1 jour, 3 jours, 1 semaine, 1 mois, 3 mois, 5 mois.
2. « Je sais » : palier suivant. « À revoir » : même palier. « Difficile » : retour à 15 min.
3. La carte rejoue la phrase dans sa scène d'origine.

## 8. Moteur de scène

1. Un seul canvas WebGL derrière toutes les vues. Un seul contexte. Faible coût batterie.
2. Shader unique : cadrage « cover », profondeur estimée (luminance + hauteur), parallaxe au doigt ou au gyroscope.
3. Transition entre scènes : fondu en bruit avec un liseré violet.
4. Lumière de voix : un `AnalyserNode` mesure le niveau audio. Le niveau pilote une lueur et un léger zoom.
5. Humeur : `uMood` positif ajoute saturation et étincelles. `uMood` négatif retire la couleur et décale les canaux.
6. Une source peut être une photo ou une vidéo. Une vidéo est envoyée au GPU image par image.
7. Sans WebGL : la photo s'affiche en CSS. Avec « réduire les animations » : la scène reste presque fixe.

## 9. Prototype

1. Dossier `prototype/`. Page statique, sans dépendance.
2. `data.json` : 2 parcours (Russe A1 pour francophones, Français A1 pour anglophones), 50 shorts.
3. Onglets : Accueil (fil de shorts), Explorer (recherche dans les expressions, vidéos, leçons et scènes), Scènes, Réviser, Profil.
4. Progression dans le navigateur (localStorage). Aucun serveur.
5. Pour régénérer les données : `node scripts/export-russtudy.mjs <chemin-du-dépôt-Russtudy>`.
6. Pour copier les leçons animées : `node scripts/export-cours-anime.mjs <chemin-du-dépôt-Russtudy>`.
7. Pour lancer : `cd prototype && python3 -m http.server`, puis ouvrir `http://localhost:8000`.

## 10. Format d'un clip gamma (à brancher)

```json
{ "word": "ou", "lang": "fr",
  "clips": [ { "video": "media/gamma/ou/03.mp4", "t": [1.2, 3.9],
               "text": "Tu viens ou tu restes ?", "tr": "Are you coming or staying?",
               "source": "youtube:<id>@<début>" } ] }
```

1. Le moteur lit `video` comme une texture. Le champ `t` borne la phrase.
2. Le texte karaoké utilise `t` comme une réplique Russtudy.

3. Le prototype lit déjà `media/gamma/manifest.json`. Il insère une diapositive vidéo tous les 4 shorts. Champ `slow` : la deuxième écoute, à ×0,8.
4. Une vidéo s'affiche en cadrage « contain », sans déformation de profondeur. Le texte gravé reste net.

## 11. Étapes suivantes

1. Partager le dossier de sortie gamma avec cette session (Remote Control), ou pousser son manifeste sur GitHub.
2. Corriger d'abord les phrases coupées signalées par la file gamma. Ne pas publier un clip coupé.
3. Vérifier les droits des extraits YouTube avant toute mise en ligne publique.
4. Ouvrir la leçon animée au chapitre qui enseigne l'expression du short (aujourd'hui : chapitre 1).
5. Remplacer « Je l'ai dit » par une reconnaissance vocale dans l'application native.
6. Synchroniser le carnet avec un compte (Neon), après le test.

## 12. Charte graphique

1. Phrasio est une application indépendante. Nom unique : « Phrasio ».
2. La charte est dans `charte/` : `README.md` (règles), `tokens.json` (couleurs, typo, espaces, arrondis), `components/` (aperçus), `assets/Logos/`.
3. Le prototype s'installe sur l'écran d'accueil sous le nom « Phrasio » (`prototype/manifest.webmanifest`, icônes `icon-*.png`).
