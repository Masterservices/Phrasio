# Phrasio — charte graphique

Phrasio est une application indépendante pour apprendre une langue par des phrases courtes en vidéo.
Promesse : **Apprenez une langue autrement.**
Signature : *Regarde. Comprends. Réutilise. Parle !*

Source de la charte : la maquette officielle (groupe d'images « Maquette »). Les couleurs sont mesurées sur cette image.

## 1. Identité

1. Phrasio est une marque propre. Elle ne montre ni le nom, ni le logo, ni les couleurs de RusStudy.
2. Les contenus repris (audios, leçons animées) s'affichent sous la marque Phrasio.
3. Six piliers, toujours dans cet ordre :
   1. Shorts pédagogiques avec phrases clés.
   2. IA intelligente (mots, contexte, grammaire).
   3. Répétition espacée (calendrier personnalisé).
   4. Cours en direct avec professeurs.
   5. Carnet linguistique et flashcards.
   6. Suivi de progression et certifications.

## 2. Voix et rédaction

1. Phrases courtes. Une idée par phrase. Voix active.
2. Vouvoiement dans la promesse (« Apprenez »). Tutoiement dans la signature et l'application (« Regarde », « Parle »).
3. Un bouton = un verbe + un objet : « Voir le contexte », « Voir mon parcours », « Voir plus ».
4. Un chiffre vaut mieux qu'un adjectif : « 12 jours de suite ! », « 92 % de réussite ».
5. Un seul point d'exclamation par écran au plus.
6. L'émoji est permis dans le chat du cours en direct seulement (messages des élèves).

## 3. Logo

1. Symbole : une bulle de dialogue avec le triangle « lecture » blanc. Une seconde bulle bleue (`sky`) passe derrière.
2. Bulle avant : dégradé `logo-lilac` → violet → `logo-indigo`, du haut gauche vers le bas droit. Queue en bas à gauche.
3. Logo complet : symbole au-dessus du mot « Phrasio » en Plus Jakarta Sans 800, couleur `ink` (bleu nuit).
4. Sur fond sombre : mot en blanc (`phrasio-logo-inverse.svg`).
5. Zone libre : la moitié de la hauteur du symbole. Taille minimale du symbole : 32 px.
6. Interdit : changer le dégradé, retirer la bulle arrière, ajouter une ombre noire, écrire un autre mot dans le logo.

## 4. Couleurs

1. **Marque** : `violet` #6439fc et son dégradé vers `violet-light` #a667fc. Boutons principaux, onglet actif, barre de progression, badge XP.
2. **Texte** : `ink` #0e0b42 (bleu nuit), `ink-muted` #55537a.
3. **Fond** : lavande `surface` #f6f3ff avec des bulles floues `violet-soft` et `sky`. Cartes blanches `surface-raised` ou verre `glass`.
4. **Expression clé** : `yellow` #fed412. Surlignage jaune sur fond clair. Texte jaune sur surlignage violet sur vidéo.
5. **Calendrier** : `step-short` (bleu) → `step-mid` (ambre) → `step-long` (violet), du palier court au palier long.
6. **Notes** : `ko` (croix, Difficile), `warn` (?, À revoir), `ok` (coche, Je sais).
7. Le texte coloré utilise les variantes `-text` : `violet-text`, `ok-text`, `ko-text`. Jamais `yellow`, `sky`, `warn` en texte sur fond clair.
8. Dégradés permis : boutons et barres (`violet` → `violet-light`), logo. Pas d'autre dégradé.

## 5. Typographie

1. Interface : **Plus Jakarta Sans** (Google Fonts), 500 à 800.
2. Signature : **Dancing Script** 600 (Google Fonts), couleur `script`. Hypothèse : la police exacte de la maquette n'est pas connue. Remplacez-la si vous avez le fichier.
3. Styles : `wordmark` 64/68 800 · `display` 34/38 800 · `title` 22/28 800 · `overlay` 30/36 700 (texte sur vidéo) · `heading` 17/24 700 · `body` 15/22 500 · `label` 13/18 600 · `caption` 11/14 600.
4. La signature manuscrite sert seulement pour « Regarde. Comprends. Réutilise. Parle ! ». Jamais dans un bouton.

## 6. Formes, espaces, ombres

1. Grille de 4 px : `space-1` 4 → `space-8` 32.
2. Arrondis généreux : cartes `radius-lg` 24, lignes et tuiles `radius-md` 16, boutons et puces `radius-pill`.
3. Ombre violette douce `shadow-soft` sous les cartes blanches. Ombre `shadow-button` sous le bouton dégradé.
4. Pas d'ombre noire. Pas de filet coloré sur un seul côté.

## 7. Iconographie

1. Icônes au trait, 2 px, bouts arrondis, grille 24 px. Couleur : `currentColor`.
2. Icônes de fonctionnalité : dans un disque `violet-soft`, trait `violet`.
3. Icônes de statistique et de note : une couleur de signal (`info`, `ok`, `warn`, `ko`), chiffre en `ink`.
4. Rail vidéo : icônes blanches 28 px, pleines quand l'action est faite.

## 8. Images et vidéo

1. Vidéo verticale 9:16, personnes réelles, lumière naturelle, sourire, lieu reconnaissable.
2. Texte sur vidéo : blanc, ombre douce, ou sur `scrim`.
3. Vignettes de résultats : `radius-sm`, bouton lecture blanc au centre.
4. Cours en direct : fond `night`, badge LIVE, mosaïque des participants.

## 9. Mouvement

1. Transition de short : fondu en bruit avec un liseré `violet`, 600 ms.
2. Mot en cours : le surlignage glisse de mot en mot, sans rebond.
3. Réponse juste : la scène s'éclaire, quelques étincelles, 400 ms. Fausse : la scène se trouble, 300 ms.
4. « Réduire les animations » : fondus simples seulement.

## 10. Accessibilité

1. Texte : contraste 4,5:1 au moins dans les deux thèmes. Exception gardée de la maquette : le mot LIVE (3,9:1).
2. Le texte blanc du bouton dégradé se place sur la moitié violet (6:1).
3. Juste/faux, paliers, notes : la couleur ne suffit jamais. Le mot est écrit.
4. Focus clavier : anneau `focus-ring` 2 px. Cible tactile : 44 px au moins.

## Utiliser ce système

1. Couleurs : jetons sémantiques, thème clair (principal) et sombre.
2. Composants : classes CSS `ph-*` dans `components/bundle.css`. Pas de JavaScript.
3. Le prototype (`prototype/index.html`) doit reprendre ces jetons. Il garde aujourd'hui un fond sombre immersif.
