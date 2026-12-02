# Sauver VOLTÉA — charte graphique

> Mise en œuvre : `assets/css/charte.css` (chargée avant toute feuille de page). Jetons : `docs/charte/tokens.json`. Thème sombre : `<html data-theme="sombre">`. Version consultable en ligne : design system « Sauver VOLTÉA » (Claude).

**Sauver VOLTÉA** est une activité YEPPA : une étude de cas fictive de SES dans laquelle six comités de direction de quatre élèves doivent sauver un constructeur automobile en crise, en choisissant entre trois plans pour 2027. Signature : **Décider • Calculer • Défendre**.

L'univers visuel est celui de la **salle du conseil d'une industrie électrique** : un marine institutionnel qui pose le sérieux de la décision, un bleu-vert de marque pour VOLTÉA, un vert électrique pour l'énergie et la progression, et une petite étincelle orange pour l'attention. L'interface reste claire, aérée et lisible au vidéoprojecteur.

Cette charte est la couche D (thème) du cahier des charges : elle s'applique à la page d'accueil, à la console professeur, à la console élève, au mode projection et aux impressions.

## Principes

1. **Lisible de loin.** Tout ce qui est projeté (minuteur, étapes, tableau comparatif) doit se lire depuis le fond de la classe : chiffres en Montserrat, contrastes AA au minimum.
2. **La couleur n'est jamais seule.** Les plans A / B / C portent toujours leur **lettre** ; un résultat négatif porte toujours son **signe −** ; un état de synchro porte toujours son **libellé**.
3. **Un chiffre, une unité.** Les montants s'écrivent en M€ avec espace insécable et virgule décimale : `−12 M€`, `+3,5 M€`, `16 589 véhicules`, `88 000 t CO₂e`.
4. **Fictif et assumé.** La mention « Entreprise et données fictives » reste visible sur chaque écran élève et sur chaque impression.

## Ton et rédaction

- **Professeur** : vouvoiement, phrases courtes, verbes d'action. « Démarrer la séance », « Ouvrir la phase pour le groupe 3 ».
- **Élève** : tutoiement, consignes directes, rôle rappelé. « Ton identifiant (groupe et expertise) et ton code t'ont été remis par ton professeur. »
- Boutons : verbe à l'infinitif, majuscule initiale seulement. « Se connecter », « Valider la fiche », « Vérifier mes calculs ».
- Titres de section en capitales, en Merriweather : « TROIS PLANS POUR 2027 », « UNE SÉANCE EN 4 ÉTAPES ».
- Pas d'émoji, pas de point d'exclamation dans l'interface, pas de jargon technique (« Enregistré » plutôt que « Synchronisé avec le serveur »).
- Vocabulaire du jeu : *comité de direction*, *expert 1 à 4*, *actionnaires*, *assemblée générale*, *soutenance*, *scénario favorable / prudent*.

## Couleurs

Tous les jetons existent en thème **Clair** (par défaut) et **Sombre**. Le jeton `usage` de chaque couleur indique sur quel fond elle est lisible.

| Rôle | Jetons | Règle |
| --- | --- | --- |
| Fonds | `surface`, `surface-alt`, `surface-raised` | Page, zones secondaires, cartes |
| Bordures | `line`, `control` | Filets décoratifs ; bordures de champs (3:1 minimum) |
| Texte | `ink`, `ink-muted` | Jamais de gris plus clair que `ink-muted` pour du texte |
| Institution | `marine` + `on-marine` | En-têtes de cartes, bouton élève, barre haute |
| Marque | `voltea`, `voltea-ink`, `voltea-soft` | Mot VOLTÉA, liens, sélection, « Votre document » |
| Action | `action`, `action-hover`, `on-action` | Un seul bouton principal par écran |
| Décor énergie | `electrique` | Filets, barres de progression, présence — jamais de texte dessus |
| Étincelle | `etincelle`, `etincelle-ink`, `focus` | Accent du É, focus clavier, mise en avant ponctuelle |
| États | `alerte`/`on-alerte`, `perte`/`perte-soft`, `gain` | Minuteur < 2 min, pertes et erreurs, gains et cases justes |
| Plans | `plan-a`, `plan-b`, `plan-c` (+ `-soft`, `on-plan`) | Bleu, vert, violet — toujours avec la lettre |
| Étapes | `etape-1` à `etape-4` (+ `-soft`) | Diagnostiquer, Simuler, Décider, Soutenir |

Le vert `electrique` (#18B37E) donné dans le cahier des charges est trop clair pour porter du texte blanc (2,6:1) : il reste décoratif, et le bouton principal utilise `action` (#0B7A55, 5,3:1).

## Typographie

Trois familles, **auto-hébergées** dans `assets/fonts/` (sous-ensembles WOFF latin + français, licence OFL dans `assets/fonts/licences/`), déclarées dans `assets/css/charte.css`.

- **Montserrat** (`--font-display`) — titres, nom de l'activité, tous les chiffres (minuteur, indicateurs, tableaux) avec `font-variant-numeric: tabular-nums`.
- **Lora** (`--font-serif`) — la voix éditoriale du dossier : titres de section en capitales, accroche en italique (« Décider, calculer et défendre une stratégie d'entreprise »), titres de cartes « Professeur » / « Élève ».
- **Source Sans 3** (`--font-sans`) — tout le texte courant, champs, boutons, documents.

Échelle : `hero` 64 · `h1` 40 · `h2` 28 · `h3` 20 · `body-lg` 18 · `body` 16 · `body-sm` 14 · `label` 13 · `caption` 12. En mode projection, le minuteur utilise le style `minuteur` (160 px).

## Mise en page

- Grille 12 colonnes, contenu limité à `content-max` (1200 px), gouttières `space-6` (ordinateur) et `space-4` (mobile).
- Trois formats vérifiés à chaque écran : **1920 × 1080** (projection, sans défilement), **768 × 1024**, **390 × 844** (aucun défilement horizontal).
- Cibles tactiles ≥ `target-min` (44 px). Cartes en `radius-lg` + `shadow-card` ; illustration d'accueil en `radius-xl`.
- Espacements sur l'échelle 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 uniquement.

## Logo et images

- **Logotype** : « Sauver » en `marine`, « VOLTÉA » en `voltea`, Montserrat 800 ; l'accent du É peut être rehaussé en `etincelle`. Voir `assets/Logos/`.
- **Monogramme** : V bleu-vert et étincelle orange sur carré marine, pour favicon et icône d'application.
- Le logo **YEPPA** reste celui de la plateforme (en-tête de la page d'accueil) ; il n'est pas redessiné ici.
- **Illustration** : scène de classe et usine VOLTÉA (voir `assets/Maquettes/`). Jamais d'image contenant du texte utile : les documents sont en HTML.

## Iconographie

Pictogrammes au trait, 24 px, épaisseur 1,75, coins arrondis, couleur `currentColor` (style Lucide). Icônes de référence : loupe (Diagnostiquer), histogramme (Simuler), cible (Décider), mégaphone (Soutenir), toque (Professeur), groupe (Élève), cadenas, œil barré, flèche d'entrée.

## Accessibilité

- Contraste AA vérifié pour chaque couple texte / fond dans les deux thèmes (valeurs dans les notes des jetons).
- Focus clavier visible : `box-shadow: 0 0 0 2px var(--surface), 0 0 0 5px var(--focus)`.
- `aria-live="polite"` sur le minuteur et l'indicateur de synchro ; `lang="fr"` (puis `dir="rtl"` pour l'hébreu en V2 : utiliser des propriétés logiques `margin-inline-start`, etc.).

## Composants

Classes préfixées `sv-` dans `assets/css/charte.css` (HTML + CSS, sans framework) : Bouton, Carte de connexion, Champ numérique, Plan, Étapes de séance, Minuteur, Indicateur chiffré, Synchro, Titre de section, Mention fictive.
