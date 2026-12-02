# Sauver VOLTEA

Activité YEPPA : étude de cas immersive de Première spécialité SES. Six comités de direction doivent sauver un constructeur automobile fictif en crise : choisir un plan pour 2027, le justifier par des calculs et le défendre devant les actionnaires. *Décider • Calculer • Défendre.*

En ligne (à venir) : **https://sauvervoltea.yeppa.fr** (Vercel + Supabase, sur le modèle de La République en débats et de StartUp Resto).

## État

- [x] Lot 1 — Page d'accueil responsive (ordinateur, tablette, téléphone), connexions professeur (compte YEPPA) et élève (code `G1-E2` + code individuel, sans nom), messages d'attente tant que les fonctions Supabase ne sont pas installées.
- [x] Lot 2 — Dossier maître en Markdown, chaîne de contenu (`npm run contenu`) avec contrôle bloquant, moteur de calcul `assets/js/metier/voltea.js` et ses tests.
- [ ] Lot 3 — Migration Supabase `sv_*` et fonctions sécurisées, testées en local.
- [ ] Lot 4 — Console professeur : parties, forfaits, comités, codes, impression.
- [ ] Lot 5 — Console élève : documents, fiche d'expertise, fiches collectives.
- [ ] Lot 6 — Phases, minuteur partagé, temps réel, mode projection.
- [ ] Lot 7 — Suivi, correction proposée, évaluation.
- [ ] Lot 8 — Séance 2 : assemblée générale.
- [ ] Lot 9 — Gestion documentaire du professeur, exports.
- [ ] Lot 10 — Recette et mise en production.

## Commandes

Aucune dépendance npm (Node 18 ou plus).

```bash
npm run contenu        # dossier maître → contenu/*.json → contrôle bloquant → supabase/02-contenu.sql
npm run tester-metier  # tests du moteur de calcul (valeurs de l'annexe corrigée)
npm run tester         # contrôle du contenu + tests du moteur
npm run dev            # http://localhost:3000
```

## Contenu du dépôt

- `index.html`, `assets/` : le site (accueil ; `prof/` et `eleve/` sont des pages d'attente jusqu'aux lots 4 et 5).
- `assets/js/metier/voltea.js` : le moteur de calcul (résultat, seuil de rentabilité, émissions, emploi, vérification du tableau de calculs).
- `docs/dossier-maitre.md` : la source unique du contenu ; `docs/cahier-des-charges.md` : le cahier des charges technique.
- `contenu/` : les données générées (voir ci-dessus).
- `scripts/` : construction, contrôle, génération SQL, tests, serveur local.
- `supabase/` : `02-contenu.sql` (généré) ; la migration arrive au lot 3.

Les dossiers `docs/`, `contenu/`, `scripts/` et `supabase/` ne sont pas publiés (`.vercelignore`).

Polices : Lora (SIL Open Font License), auto-hébergée dans `assets/fonts/`.
