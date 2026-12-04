# Phrasio — charte graphique

Phrasio est une application indépendante pour apprendre une langue par des phrases courtes en scène.
Signature : **Regarde. Comprends. Réutilise. Parle !**

## 1. Identité

1. Phrasio est une marque propre. Elle ne montre pas le nom, le logo ni les couleurs de RusStudy.
2. Les contenus repris (audios, leçons animées) s'affichent sous la marque Phrasio.
3. Promesse : une phrase vraie, dans une scène vivante, que l'élève réutilise tout de suite.
4. Public : adultes débutants (A1–A2). Deux parcours : russe pour francophones, français pour anglophones.

## 2. Voix et rédaction

1. Phrases courtes. Une idée par phrase.
2. Voix active. Tutoiement dans l'application (« Écoute », « À toi »).
3. Mots simples à un seul sens. Pas de jargon pédagogique.
4. Pas de superlatif. Pas d'urgence. Pas d'émoji dans l'interface.
5. Un bouton = un verbe + un objet au plus : « Commencer », « Réécouter », « Ajouter au carnet ».
6. Un chiffre vaut mieux qu'un adjectif : « 12 cartes à réviser », pas « Beaucoup de cartes ».
7. Exemples :
   - Oui : « Juste ! La scène s'éclaire. » — Non : « Bravo, tu es incroyable !!! »
   - Oui : « Redis la phrase. » — Non : « Maintenant, essaie donc de la prononcer toi-même. »

## 3. Couleurs

1. Trois couleurs portent la marque : `violet` (#6c4bff), `night` (#120d24), `yellow` (#ffd84a).
2. `violet` : actions principales, symbole, onglet actif. Texte `on-violet` (blanc) dessus.
3. `yellow` : **l'expression clé** et le mot karaoké en cours. Rien d'autre. Texte `on-yellow` dessus.
4. `night` : fond de scène et de lecteur. Même valeur dans les deux thèmes.
5. `ok` et `ko` : réponses justes et fausses seulement. Texte coloré : `ok-text`, `ko-text`.
6. Thème sombre : utilisez `violet-text` pour le texte violet. Le violet plein reste pour les fonds.
7. Proportions d'un écran : 70 % `surface`, 20 % `surface-raised`, 8 % `violet`, 2 % `yellow`.
8. Interdit : dégradé violet-bleu, jaune en texte sur fond clair, vert ou rouge en décor.

## 4. Typographie

1. Une seule famille : **Plus Jakarta Sans** (Google Fonts), graisses 400, 600, 700, 800.
2. Styles : `display` 34/38 800, `title` 24/30 800, `karaoke` 22/30 700, `heading` 17/24 700, `body` 15/22 400, `label` 13/18 600, `caption` 11/14 700 en capitales.
3. Le mot « Phrasio » s'écrit en 800, approche −0,02 em.
4. Le texte en langue cible (cyrillique compris) garde la même famille et la même graisse que le texte d'interface.

## 5. Formes et espaces

1. Grille de 4 px. Pas : `space-1` 4 → `space-8` 32.
2. Formes douces : pilules (`radius-pill`) pour puces, boutons et mots karaoké.
3. Cartes : `radius-lg` (18 px). Feuilles : `radius-xl` (24 px). Options de quiz : `radius-sm` (12 px).
4. Symbole du logo : rayon = 1/3 du côté (`radius-mark` à 48 px).
5. Pas d'ombre portée sur les cartes. Un filet `line` sépare les surfaces.

## 6. Logo

1. Symbole : carré violet arrondi avec le triangle « lecture » blanc. Il dit « regarde ».
2. Logo complet : symbole + « Phrasio ». Fichiers dans le groupe Logos.
3. Zone libre : la moitié du symbole. Taille minimale : 24 px.
4. Ne déformez pas, ne recolorez pas, ne mettez pas d'ombre.

## 7. Iconographie

1. Icônes pleines (fill), grille 24 px, coins légèrement arrondis.
2. Couleur : `currentColor`. Sur la scène : blanc sur `scrim`.
3. Pas d'illustration de personnage. L'image vient des scènes (photos, vidéos).

## 8. Images et scènes

1. Photo verticale 9:16, lumière naturelle, lieu réel (café, rue, gare).
2. Pas de texte gravé dans la photo. Le texte vient de l'application.
3. Texte sur image : toujours sur `scrim` ou `night`.
4. Vidéo : cadrage « contain », jamais de déformation.

## 9. Mouvement

1. Transition de scène : fondu en bruit avec un liseré `violet`, 600 ms.
2. Lumière de voix : la lueur suit le niveau audio. Faible, jamais clignotante.
3. Réponse juste : la scène s'éclaire, saturation +, quelques étincelles, 400 ms.
4. Réponse fausse : la scène se trouble, couleur −, léger décalage RVB, 300 ms.
5. Karaoké : la pilule jaune glisse de mot en mot, sans rebond.
6. « Réduire les animations » : scène presque fixe, fondus simples.

## 10. Accessibilité

1. Texte : contraste 4,5:1 au moins, dans les deux thèmes.
2. Juste/faux : la couleur ne suffit jamais. Ajoutez le mot (« Juste », « Faux »).
3. Focus clavier : anneau `focus-ring` de 2 px, décalé de 2 px.
4. Cible tactile : 44 px au moins (boutons 48 px, rail 46 px).

## Utiliser ce système

1. Les couleurs sont des jetons sémantiques avec un thème clair et un thème sombre.
2. Les composants sont des classes CSS `ph-*` dans `components/bundle.css`. Pas de JavaScript.
3. Le prototype (`prototype/index.html`) utilise les mêmes valeurs : `--v`, `--y`, `--bg`, `--ink`, `--mut`, `--line`.
