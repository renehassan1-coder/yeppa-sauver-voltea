# CLAUDE.md

## Langue

L'utilisateur parle exclusivement français. Réponses, explications, commentaires de code et textes de l'interface en français. Messages de commit en anglais, à l'impératif, sur une seule ligne.

## Le projet

« Sauver VOLTEA » est une activité YEPPA : étude de cas de Première spécialité SES. Six comités de direction (groupes de quatre experts) choisissent une stratégie pour un constructeur automobile fictif en crise (plans A, B, C), la justifient par des calculs et la défendent devant les actionnaires. Le cahier des charges complet est `docs/cahier-des-charges.md` ; le contenu vient uniquement de `docs/dossier-maitre.md` (conversion du dossier pédagogique `Sauver_VOLTEA_Dossier_90_minutes.docx`).

Adresse de production : **sauvervoltea.yeppa.fr**. Toute autre adresse (dont `*.vercel.app`) utilise la base de test ; `localhost` utilise le serveur local.

L'architecture reprend celle de `yeppa-republique-en-debats` (elle-même issue de `yeppa-knesset`) : pages statiques HTML/CSS/JS servies par Vercel, dialogue direct avec Supabase (clé publique + JWT, RLS partout, écritures par fonctions `security definer`), fonctions Node CommonJS dans `api/` pour les opérations privilégiées. Aucune dépendance npm. Le découpage en couches (moteur YEPPA générique / module métier / contenu / thème / données de partie) est celui de StartUp Resto : aucun chiffre du scénario n'est écrit en dur dans le code.

## Contenu

`docs/dossier-maitre.md` est la source unique. `npm run contenu` régénère `contenu/` (identite, documents, fiches, scenario, corrige, bareme), lance le contrôle bloquant `scripts/verifier-contenu.js`, puis génère `supabase/02-contenu.sql`. Ne jamais modifier les JSON à la main. Le contrôle recalcule tout le corrigé de l'annexe avec le moteur : une coquille dans le dossier ou une erreur de formule bloque. Il vérifie aussi que la page d'accueil (plans, déroulé, chiffres clés) reste fidèle au dossier. L'étendre quand un nouvel invariant mérite d'être protégé.

## Moteur de calcul

`assets/js/metier/voltea.js` : fonctions pures (navigateur `window.SV_METIER` et Node). Unités internes : euros entiers et kg de CO₂e entiers ; conversion en M€ et en tonnes à l'affichage. L'investissement initial n'entre jamais dans le résultat annuel. `verifierCalculs` dit « juste / à revoir » et nomme l'erreur typique, sans jamais renvoyer la valeur juste. Toute modification passe `npm run tester-metier`.

## Supabase (à partir du lot 3)

Même projet que les autres activités YEPPA (comptes professeurs, `activity_catalog`, forfaits). Identifiant d'activité `sauver-voltea`, tables et fonctions préfixées `sv_`, sans accès direct aux tables : tout passe par les fonctions `sv_*` (SECURITY DEFINER, `search_path = ''`). Pour ce qui est commun à YEPPA (création, suppression, archivage de partie, forfaits, mode démo, partie « démarrée »), utiliser les fonctions communes plutôt que de les réécrire. Scripts idempotents appliqués à la main : base de TEST d'abord, production ensuite.

## Local

`npm run dev` : `scripts/dev-server.js` sert le site comme Vercel et simule Supabase sur `/sb` en appelant les vraies fonctions `sv_*` d'un PostgreSQL local (base `sv_dev`, à partir du lot 3). Sans base locale, les fonctions répondent « introuvable » et l'accueil affiche ses messages d'attente. Client navigateur : `assets/js/sb.js` (fetch, sans dépendance, `window.SV_SB`) ; `assets/js/config.js` choisit la base.

## Règles

- Aucun texte dans les images : titres, formulaires, plans et documents sont du HTML.
- CSP stricte (`vercel.json`) : pas de script ni de style en ligne, pas d'attribut `style=`, pas de police ou de script venant d'un CDN (sauf Cloudflare Turnstile).
- Mises en page à vérifier à chaque modification : 1920 × 1080 et 1440 × 900 (sans défilement), 768 × 1024, 390 × 844 (sans défilement horizontal).
- Élèves : aucun nom réel stocké ; connexion par code de comité `G{groupe}-E{expert}` (groupes 1 à 8, experts 1 à 4) et code individuel, en session anonyme Supabase. Les noms restent dans le navigateur du professeur.
- Un élève ne doit jamais pouvoir obtenir le corrigé, les fiches d'un autre groupe ou une note non validée : filtrage côté serveur.
- L'entreprise et les données sont toujours présentées comme fictives.
