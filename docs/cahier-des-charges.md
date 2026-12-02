# Cahier des charges techniques — « Sauver VOLTEA »

*Activité YEPPA · Version du 2 décembre 2026 · Source pédagogique : `Sauver_VOLTEA_Dossier_90_minutes.docx`*

> **Principe directeur.** Sauver VOLTEA est la troisième activité connectée de YEPPA. Elle ne réinvente rien de ce qui existe : elle **réutilise le moteur YEPPA** (comptes, parties, forfaits, mode démo, connexion élève par code, chaîne de contenu, tests, déploiement) tel qu'il a été construit pour **StartUp Resto** et **La République en débats**, et n'ajoute que ce qui est propre au jeu : le scénario VOLTEA, le moteur de calcul financier et environnemental, les fiches collectives et la soutenance.

---

## 1. Objet et périmètre

### 1.1 L'activité

Étude de cas fictive de **Première spécialité SES**. Six groupes de quatre élèves forment chacun le comité de direction d'un constructeur automobile en crise (VOLTEA, 520 salariés, perte de 12 M€ en 2026). Ils doivent choisir entre trois plans pour 2027 (A — reconquérir le marché, B — gagner en productivité, C — miser sur l'innovation), justifier leur choix par des calculs et prendre en compte emploi, environnement et risques.

| Élément | Valeur |
| --- | --- |
| Nom | Sauver VOLTEA |
| Signature | Décider • Calculer • Défendre |
| Sous-titre | Décider, calculer et défendre une stratégie d'entreprise |
| Public | Première spécialité SES (extensible : BTS, STMG) |
| Organisation | 6 groupes × 4 élèves (experts 1 à 4) |
| Séance 1 | 90 min de travail, 6 phases chronométrées |
| Séance 2 | Assemblée générale : 6 soutenances de 5 min + 10 min de synthèse |
| Identifiant d'activité | `sauver-voltea` (préfixe des objets SQL : `sv_`) |
| Domaine | `sauvervoltea.yeppa.fr` (décidé) |

### 1.2 Ce que l'application doit faire

Transformer le dossier papier (5 documents, 4 fiches d'expertise, 3 fiches collectives, plan de soutenance, grille d'observation, annexe corrigée) en une application à deux consoles :

- **Console professeur** : créer la partie, constituer les groupes, distribuer les accès, piloter les phases et le minuteur en direct, suivre les productions de chaque groupe, recevoir une correction proposée, noter, animer la séance de soutenance en mode projection.
- **Console élève** : lire le dossier documentaire, remplir sa fiche d'expertise, coproduire en temps réel les fiches collectives de son groupe, préparer l'oral, puis jouer l'actionnaire pendant les soutenances des autres groupes.

### 1.3 Hors périmètre V1

- Correction par IA (prévue en V2, même emplacement que dans La République en débats : fonction serveur dans `api/`).
- Variantes chiffrées du scénario par classe (prévue en V1.1, § 5.5).
- Version hébreu (prévue en V2 grâce à l'i18n de StartUp Resto, § 6.6).
- Paiement en ligne (le moteur forfaits existant suffit).

---

## 2. Réutilisation du moteur YEPPA : ce qui est repris, ce qui est créé

L'architecture suit les cinq couches définies dans le cahier des charges de StartUp Resto (§ 3) : **A. moteur YEPPA générique**, **B. module métier**, **C. contenu**, **D. thème**, **E. données de partie**. Règle reprise telle quelle : les fonctions génériques ne connaissent ni « voiture », ni « plan », ni « CO₂ » ; aucun chiffre du scénario n'est codé en dur dans le calcul.

### 2.1 Repris sans modification (couche A — fonctions communes déjà en production)

| Brique | Origine | Usage dans VOLTEA |
| --- | --- | --- |
| Comptes professeurs YEPPA, console admin `yeppa.tech/admin` | Knesset / socle commun | Mêmes comptes, ouverture de l'activité par `professor_activity_access` |
| `activity_catalog` | Socle commun | Nouvelle ligne `sauver-voltea`, statut `test` puis `production` |
| Forfaits établissements : `creer_partie`, `supprimer_partie`, `archiver_partie`, `journal_forfaits` | `yeppa-knesset/supabase/sync/07-forfaits-etablissements.sql` | Création des parties avec quota, plafond, codes d'erreur stables (`quota_atteint`, `plafond_atteint`, `forfait_expire`…) |
| Déclencheur `yeppa_marquer_partie_demarree` | Socle commun (posé sur `rd_players` dans République) | Posé sur `sv_joueurs` : partie « démarrée » à la 1re connexion élève, suppression alors refusée |
| Mode démo (`demo_max_groups`, `demo_max_students`, `tier = 'demo'`) | `06-mode-demo.sql` (République), § « Compte démo » (StartUp Resto) | 1 groupe, 4 élèves, déclencheur différé côté base |
| Écran « Mes parties » / « Mon établissement » | `commun/mes-parties.js` (StartUp Resto) | Même écran, même textes `prof.forfaits.*` |
| Connexion élève anonyme + Turnstile | République (`rd_eleve_connexion`, 20 essais / 10 min) | `sv_eleve_connexion(code, code_individuel)` |
| Client navigateur `sb.js` (fetch, sans dépendance) et `config.js` (production / test / locale selon l'adresse) | République | Copiés, avec le domaine VOLTEA |
| CSP stricte, en-têtes, `noindex` des consoles | `vercel.json` République | Copié, domaine Supabase inchangé |
| Serveur local `scripts/dev-server.js` (simule Supabase sur `/sb` avec les vraies fonctions) | République | Copié |
| Banc de tests SQL `npm run tester-sql` (PostgreSQL local, scénario prof/élève) | République | Copié, scénario VOLTEA réécrit |

### 2.2 Repris et adapté (patrons éprouvés)

| Brique | Origine | Adaptation VOLTEA |
| --- | --- | --- |
| **Chaîne de contenu** : `docs/dossier-maitre.md` → `npm run contenu` → `contenu/*.json` → `supabase/02-contenu.sql`, contrôle bloquant `verifier-contenu.js` | République | Source = le dossier VOLTEA converti en Markdown ; invariants propres (§ 5.4) |
| **Gestion documentaire** : documents servis par Supabase et corrigeables sans redéploiement (`rd_kits`, à l'image de `party_documents` de Knesset) | République / Knesset | `sv_documents` + documents ajoutés ou masqués par le professeur pour sa partie (§ 4.4) |
| **Filtrage serveur de la visibilité** : RPC `security definer`, `search_path = ''`, aucun accès direct aux tables | République (`rd_eleve_kit`) | L'annexe corrigée n'est jamais servie à un élève |
| **Tirage au sort sans noms en base** : `tirage.js`, noms dans le `localStorage` du professeur, export CSV | République | Répartition d'une liste de classe en 6 groupes × 4 experts (§ 4.2) |
| **Cartes de connexion imprimables** | République (PR « impression-etiquettes »), StartUp Resto (`acces-eleves.js`) | Une étiquette par élève : groupe, expertise, code, code individuel |
| **Correction proposée sans IA** : `correction.js`, utilisable navigateur + Node, testée | République | Contrôle des calculs, de la cohérence décision / chiffres, de la complétude (§ 4.6) |
| **Évaluation par critères, publication après validation** | République (`rd_prof_evaluer`), StartUp Resto (`evaluations.js`) | Barème /20 du dossier, par groupe, plus bonus individuel optionnel |
| **Synchronisation de groupe + temps réel** : cache mémoire, envois regroupés, `keepalive`, indicateur « Enregistré », `subscribe()` | StartUp Resto (`storage.js`, `en-ligne.js`) | Fiches collectives coéditées, verrouillage optimiste par champ (§ 6.3) |
| **Chronomètre projeté** (dépassement en « +m:ss ») | République (`debat.js`) | Minuteur des 6 phases et des soutenances de 5 min |
| **Mode projection** (vues sans menu pour vidéoprojecteur) | StartUp Resto (roue, tirage, classement) | Minuteur de phase, tableau comparatif des décisions, soutenances |
| **Export CSV / impression** | StartUp Resto (`export.js`, `impression.css`) | Productions des groupes, notes, grille d'observation |
| **Module métier pur, versionné, testé** (mêmes entrées = mêmes sorties) | StartUp Resto (`commun/metier/compte-resultat.js` + `outils/tester-*.js`) | `metier/voltea.js` (§ 5) |

### 2.3 Créé pour VOLTEA (couche B)

- le moteur de calcul `metier/voltea.js` (résultat, seuil de rentabilité, émissions, emploi, parts de marché, écarts de scénarios) ;
- la **machine à états de séance** pilotée par le professeur (phases, minuteur partagé) ;
- les **fiches collectives coéditées** (diagnostic, calculs, décision, plan oral) avec validation par chaque membre ;
- la **séance d'assemblée générale** (ordre de passage, chronos, grille d'observation des actionnaires, questions) ;
- le **tableau comparatif de classe** (plans choisis, priorités, chiffres retenus) pour la synthèse professorale.

---

## 3. Utilisateurs, rôles et droits

| Rôle | Authentification | Peut | Ne peut jamais |
| --- | --- | --- | --- |
| **Admin YEPPA** | Compte YEPPA admin | Ouvrir l'activité à un professeur (Démo / Complet), gérer forfaits, corriger les documents maîtres | — |
| **Professeur** | E-mail + mot de passe YEPPA | Gérer ses parties, groupes, codes, phases, documents de sa partie ; lire toutes les productions ; noter ; voir le corrigé | Voir les parties d'un autre professeur |
| **Gestionnaire d'établissement** | Compte YEPPA | Écran « Mon établissement » (métadonnées seulement) | Voir les élèves ou productions des autres professeurs |
| **Élève (expert)** | Session anonyme Supabase + code (`G3-E2`) + code individuel | Lire les documents de sa partie, écrire sa fiche d'expertise et les fiches de son groupe, remplir sa grille d'observation, voir son évaluation une fois validée | Voir l'annexe corrigée, les fiches d'un autre groupe avant la phase d'assemblée, les notes non validées, les codes |

**Règle de confidentialité (reprise de République)** : aucun nom réel d'élève n'est stocké dans Supabase. Le professeur colle sa liste de classe ; les noms restent dans son navigateur (`localStorage`) et dans ses exports. Les élèves sont identifiés en base par un code de type `G{groupe}-E{expert}`.

---

## 4. Exigences fonctionnelles

### 4.1 Mise en place d'une partie (console professeur)

1. **Créer la partie** via `sv_prof_creer_partie(titre, classe, abonnement_id)` qui appelle `creer_partie('sauver-voltea', …)`. Options : nombre de groupes (1 à 8, défaut 6 ; 1 en démo), date prévue de la séance 2, aide au calcul (activée / désactivée, § 4.5), mode d'évaluation (groupe seul / groupe + bonus individuel).
2. **Version du scénario** : la partie enregistre un **instantané** des documents et paramètres au moment de sa création (règle StartUp Resto § 3.1 : une correction ultérieure du dossier maître ne modifie pas une partie commencée).
3. **Statut** : brouillon → prête → séance 1 → entre-deux → séance 2 → terminée (archivable).

### 4.2 Constitution des groupes et accès élèves

- **Liste de classe** collée (Nom ; Prénom, tabulation ou virgule, export Pronote), lue par la fonction `lireEleves` de `tirage.js`.
- **Répartition** : automatique (équilibrée, groupes de 4 ; groupes de 3 ou 5 si l'effectif l'impose) ou manuelle par glisser-déposer ; renommage des groupes (« Comité 1 », ou nom choisi).
- **Groupe de 3** : l'expertise 4 (comparaison des stratégies) est partagée ; **groupe de 5** : l'expertise 2 (finances) est doublée. Règle écrite dans le module, testée par `npm run tester-tirage`.
- **Codes** : `G1-E1` … `G6-E4` ; code individuel aléatoire (8 caractères sans ambiguïté), **haché** pour la connexion, copie lisible réservée au professeur propriétaire pour réimpression (modèle `rd_prof_remplacer_militants`).
- **Impression** : planche d'étiquettes (nom + prénom depuis le navigateur, groupe, expertise, document à lire, code, code individuel) et feuille récapitulative ; option de masquer les codes à l'écran.
- **Réinitialisation** d'un code sans perte des productions.

### 4.3 Pilotage de la séance 1 (machine à états)

Le professeur fait avancer la classe dans les phases du dossier. Chaque phase a une durée par défaut modifiable avant la séance.

| Phase | Clé | Durée | Débloque côté élève | Production attendue |
| --- | --- | --- | --- | --- |
| 0 | `accueil` | — | Écran d'attente, présentation de la mission | — |
| 1 | `mission` | 8 min | Document 1, répartition des expertises (choix de l'expert par le groupe si non imposé) | Rôles confirmés |
| 2 | `analyse` | 17 min | Documents 2 à 5, **fiche individuelle d'expertise** | 4 fiches d'expertise |
| 3 | `synthese` | 18 min | **Fiche collective 01 — Diagnostic**, fiches d'expertise des coéquipiers en lecture | Diagnostic validé par les 4 |
| 4 | `calculs` | 17 min | **Fiche collective 02 — Calculs** (tableau 3 plans × 2 scénarios) | Tableau complété |
| 5 | `decision` | 18 min | **Fiche collective 03 — Décision** | Plan choisi, validation des 4 ou position dissidente |
| 6 | `oral` | 12 min | **Plan de soutenance** (phrase d'ouverture, objection, réponse, répartition des minutes) | Plan oral |
| 7 | `cloture` | — | Récapitulatif en lecture, fiches modifiables jusqu'à la séance 2 si le professeur l'autorise | — |

Exigences :

- **Minuteur partagé** : l'état (`phase`, `debut_phase`, `duree`, `en_pause`) est stocké dans `sv_sessions` et diffusé par Supabase Realtime ; chaque poste calcule le temps restant à partir de l'heure serveur (pas de dérive). Dépassement affiché en « +m:ss » (repris de `debat.js`).
- **Navigation non bloquante** : une phase ouverte reste accessible ; les fiches des phases futures sont visibles mais grisées (option professeur : « tout ouvrir »).
- **Commandes professeur** : démarrer, pause, +2 min, phase suivante / précédente, ouvrir une phase pour un seul groupe (groupe en retard).
- **Mode projection** : minuteur plein écran, phase en cours, consigne, avancement des groupes (pastilles par fiche).
- **Alerte** : 2 minutes avant la fin de phase (bandeau et signal sonore optionnel côté projection).

### 4.4 Dossier documentaire et gestion documentaire

- **Documents 1 à 5** servis comme du **HTML structuré** (titres, tableaux, encadrés « formule ») — jamais d'image contenant du texte (règle République).
- Chaque document indique l'expert concerné ; **tous les élèves accèdent à tous les documents** (consigne du dossier) ; un repère « Votre document » met en avant celui de l'expert.
- Mention permanente : « Entreprise et données fictives ».
- **Gestion documentaire professeur** (souhait déjà exprimé pour La République en débats) :
  - masquer / réafficher un document pour sa partie ;
  - ajouter un document complémentaire (texte riche limité, ou PDF ≤ 5 Mo dans un compartiment Supabase Storage privé, servi par URL signée) ;
  - modifier les consignes d'un travail d'expert ;
  - ces changements sont propres à la partie et n'altèrent pas le scénario maître.
- **Gestion documentaire admin** : correction du dossier maître dans `docs/dossier-maitre.md`, régénération par `npm run contenu`, publication par `02-contenu.sql` (nouvelle version du scénario ; les parties existantes gardent leur instantané).
- **Impression** : dossier élève complet et fiches vierges en PDF (feuille de style d'impression), pour une classe sans ordinateurs ou en secours.

### 4.5 Console élève

| Écran | Contenu | Écriture |
| --- | --- | --- |
| Connexion | Code + code individuel, Turnstile | — |
| Accueil / Mission | Contexte, mandat, rôle de l'élève, minuteur, phase en cours | — |
| Documents | Documents 1 à 5 (+ documents ajoutés par le professeur) | — |
| Ma fiche d'expertise | 2 informations essentielles, principal risque, recommandation provisoire ; travail spécifique de l'expert (questions du document) | Individuelle, autosauvegarde |
| Diagnostic (fiche 01) | Tableau « ce que nous retenons » par expert (chaque expert remplit sa ligne), diagnostic en 3 phrases, cases de validation | Collective |
| Calculs (fiche 02) | Tableau marges, charges fixes totales, résultats favorable / prudent, investissement ; détail du calcul pour un plan ; 3 questions sur les risques | Collective |
| Décision (fiche 03) | Plan, priorité, argumentaire, 2 chiffres, rejet des autres plans, inconvénient, mesure ; validation des 4 ; position dissidente | Collective |
| Oral | Répartition des 5 minutes, phrase d'ouverture, objection, réponse | Collective |
| Assemblée (séance 2) | Grille d'observation des autres comités, question à poser | Individuelle ou par groupe (option professeur) |
| Mes résultats | Note et commentaire, après validation du professeur | — |

**Aide au calcul** (option de partie) :

- **Désactivée** (défaut, conforme au dossier) : les élèves saisissent les nombres ; aucune indication de justesse.
- **Activée** : un bouton « Vérifier » indique pour chaque case *juste / à revoir* sans donner la valeur ; nombre de vérifications tracé et visible du professeur.
- Dans tous les cas : calculatrice intégrée et rappel de la formule ; **les valeurs justes ne sont jamais envoyées au navigateur de l'élève** (la vérification se fait par RPC côté serveur).

**Travail de groupe** : tous les membres voient le même état ; chaque champ affiche son dernier auteur ; présence en ligne des coéquipiers (pastilles) ; indicateur « Enregistrement… / Enregistré / Hors connexion ».

### 4.6 Suivi, correction proposée et évaluation (console professeur)

- **Tableau de bord de classe** : une ligne par groupe, une colonne par fiche (non commencée / en cours / validée), plan choisi, présence des élèves.
- **Vue groupe** : toutes les fiches du groupe, en lecture, avec horodatage et auteurs ; commentaire du professeur par fiche ; réouverture d'une fiche verrouillée.
- **Correction proposée (niveau 1, sans IA)**, sur le modèle de `correction.js` :
  - **calculs** : chaque case du tableau est comparée au corrigé (tolérance d'arrondi paramétrable, ex. ± 0,1 M€) ; erreurs typiques détectées et nommées (investissement soustrait du résultat, charges fixes de 2026 oubliées, inversion prix / coût, M€ et € confondus) ;
  - **cohérence** : les « deux chiffres les plus convaincants » existent dans les documents ou dans les résultats calculés ; le plan choisi est cohérent avec la priorité affichée ; un risque et une mesure sont renseignés ; les autres plans sont discutés ;
  - **complétude** : champs vides, validations manquantes ;
  - sortie : proposition de points pour « Exactitude et interprétation des calculs » (5 pts) et indicateurs pour les autres critères ; **rien n'est publié sans le professeur**.
- **Évaluation** : barème indicatif du dossier, modifiable avant la partie.

| Critère | Points | Saisie |
| --- | --- | --- |
| Diagnostic fondé sur les documents | 4 | Professeur (aide : complétude fiche 01) |
| Exactitude et interprétation des calculs | 5 | Proposition automatique, validée par le professeur |
| Cohérence de la stratégie et prise en compte des risques | 5 | Professeur (aide : contrôles de cohérence) |
| Qualité de la décision collective | 3 | Professeur (aide : validations, dissidence argumentée) |
| Clarté et maîtrise de l'oral | 3 | Professeur, pendant la séance 2 |

  Notes hors barème refusées par la base ; évaluation invisible pour l'élève avant validation ; fiche verrouillée après validation (règles déjà testées dans République).

### 4.7 Séance 2 — Assemblée générale

- **Ordre de passage** tiré au sort ou choisi ; affichage en projection.
- **Chrono par soutenance** : 4 × 1 min (experts 1 à 4) + 1 min objection / réponse ; passage manuel ou automatique d'une tranche à l'autre ; dépassement visible.
- **Actionnaires** : pendant chaque soutenance, les autres élèves remplissent leur grille (plan annoncé, argument chiffré retenu, question) ; le professeur voit les questions arriver et peut en projeter une.
- **Notation de l'oral** par le professeur en direct (critère 5) depuis une tablette.
- **Synthèse (10 min)** : tableau comparatif projeté (plan choisi par chaque groupe, priorité, résultats prudent / favorable cités, emplois, émissions), puis affichage du corrigé de classe au choix du professeur (graphique résultats par plan et par scénario, émissions totales vs 120 000 t de 2026).

### 4.8 Exports et archivage

CSV des productions et des notes (noms réinjectés depuis le navigateur du professeur), impression des fiches de chaque groupe, export JSON de la partie pour archivage, archivage par `archiver_partie`.

---

## 5. Moteur de calcul et contenu du scénario

### 5.1 Module `metier/voltea.js`

JavaScript pur, sans dépendance, utilisable dans le navigateur (`window.SV_METIER`) et sous Node (tests). Toutes les fonctions reçoivent l'objet `scenario` de la partie (instantané) ; **aucune constante en dur**.

| Fonction | Formule | Unités |
| --- | --- | --- |
| `marge(prix, cv)` | prix − coût variable | € |
| `chargesFixesTotales(sc, plan)` | CF 2026 + CF supplémentaires du plan | € |
| `resultat(q, prix, cv, cf)` | q × (prix − cv) − cf | € |
| `seuilRentabilite(cf, marge)` | ⌈cf / marge⌉ | véhicules |
| `emissionsAnnuelles(q, eParVoiture)` | q × e | t CO₂e |
| `emploi(sc, plan)` | effectif 2026 + variation | salariés |
| `partDeMarche(ventes, marche)` | ventes / marché | % |
| `variation(a, b)` | (b − a) / a | % |
| `ecartScenarios(sc, plan)` | résultat favorable − résultat prudent | € |
| `tableauPlans(sc)` | toutes les lignes du corrigé pour A, B, C | objet |
| `verifierSaisie(saisie, attendu, tolerance)` | comparaison case par case, détection des erreurs typiques | objet |

Règles : calculs internes en euros entiers ; conversion en M€ à l'affichage seulement ; formatage localisé (`Intl.NumberFormat('fr-FR')`, espaces insécables) ; l'investissement initial n'entre **jamais** dans le résultat annuel (point de vigilance du dossier).

### 5.2 Paramètres du scénario de référence (`contenu/scenario.json`)

| Paramètre | Valeur |
| --- | --- |
| Effectif 2026 | 520 |
| Marché européen 2025 / 2026 | 1 400 000 / 1 600 000 véhicules |
| Ventes VOLTEA 2025 / 2026 | 22 000 / 20 000 |
| Prix VOLTEA 2025 / 2026 | 30 000 € / 30 000 € |
| Prix concurrents 2025 / 2026 | 28 500 € / 27 500 € |
| Coût variable 2026 | 24 000 € |
| Charges fixes 2026 | 132 M€ |
| Ventes 2027 sans stratégie | 19 000 |
| Émissions par voiture 2026 | 6 t CO₂e |
| Enveloppe d'investissement | 25 M€ max |

| Plan | Prix | Coût variable | CF supp. | Invest. | Ventes fav. | Ventes prud. | Emploi | t CO₂e / voiture |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | 28 000 € | 22 000 € | 6 M€ | 8 M€ | 25 000 | 20 000 | +20 | 5,8 |
| B | 30 000 € | 21 500 € | 9 M€ | 20 M€ | 20 000 | 17 000 | −50 | 5,2 |
| C | 33 000 € | 25 000 € | 18 M€ | 25 M€ | 22 000 | 16 000 | +10 | 4,0 |

### 5.3 Valeurs de référence (tests unitaires obligatoires)

Le module doit retrouver exactement l'annexe corrigée :

| Contrôle | Attendu |
| --- | --- |
| Résultat 2026 | −12 M€ |
| Résultat 2027 sans changement | −18 M€ |
| Seuil 2026 | 22 000 véhicules |
| Croissance du marché / des ventes | +14,3 % / −9,1 % |
| Part de marché 2025 → 2026 | 1,57 % → 1,25 % (−0,32 point) |
| Écart de prix avec les concurrents | 1 500 € → 2 500 € |
| Marges A / B / C | 6 000 / 8 500 / 8 000 € |
| CF totales A / B / C | 138 / 141 / 150 M€ |
| Résultat favorable A / B / C | +12 / +29 / +26 M€ |
| Résultat prudent A / B / C | −18 / +3,5 / −22 M€ |
| Écart fav. − prud. A / B / C | 30 / 25,5 / 48 M€ |
| Seuil A / B / C | 23 000 / 16 589 / 18 750 |
| Emploi 2027 A / B / C | 540 / 470 / 530 |
| Émissions fav. A / B / C | 145 000 / 104 000 / 88 000 t |
| Émissions prud. A / B / C | 116 000 / 88 400 / 64 000 t |
| Émissions 2026 | 120 000 t |

Commande : `npm run tester-metier` (bloquante en intégration, sur le modèle de `outils/tester-compte-resultat.js`).

### 5.4 Chaîne de contenu et invariants

- Source unique : `docs/dossier-maitre.md` (conversion du `.docx` du projet). Le `.docx` reste l'export Word.
- `npm run contenu` produit `contenu/documents.json` (documents 1 à 5 en blocs), `contenu/fiches.json` (structure des fiches et de leurs champs), `contenu/scenario.json` (paramètres), `contenu/corrige.json` (annexe professeur), `contenu/bareme.json`, puis `supabase/02-contenu.sql`.
- Contrôle bloquant `verifier-contenu.js` :
  - chaque chiffre des documents existe dans `scenario.json` et inversement ;
  - le corrigé est **recalculé** par `metier/voltea.js` et doit être identique à celui du dossier (empêche une coquille dans un tableau) ;
  - l'investissement de chaque plan ≤ enveloppe ;
  - la somme du barème = 20 ;
  - les durées des phases somment 90 min ;
  - la mention « fictif » est présente.
- Les JSON ne sont jamais modifiés à la main.

### 5.5 Variantes (V1.1)

Pour éviter la copie entre classes ou refaire l'activité : un jeu de paramètres alternatif (prix, volumes, charges) généré à partir de bornes définies dans le scénario, avec **recalcul automatique du corrigé** et vérification que l'arbitrage reste pédagogiquement intéressant (par ex. un seul plan rentable en scénario prudent). Le professeur choisit « scénario de référence » ou « variante » à la création.

---

## 6. Architecture technique

### 6.1 Principes (repris de République / Knesset)

- **Pages statiques** HTML / CSS / JS servies par Vercel ; **aucune dépendance npm** ; pas de framework.
- **Supabase** : même projet que les autres activités YEPPA (comptes professeurs, `activity_catalog`, forfaits). Base **TEST** (`Yeppa-Knesset-TEST`) puis **production** (`Yeppa`).
- Dialogue direct navigateur ↔ Supabase avec la clé anon + JWT ; **RLS activée partout** ; tables `sv_*` sans accès direct ; écritures et lectures par fonctions `sv_*` `SECURITY DEFINER`, `search_path = ''`.
- Fonctions Node CommonJS dans `api/` seulement pour les opérations privilégiées (IA en V2, génération de PDF si nécessaire).
- Polices auto-hébergées ; CSP stricte sans script ni style en ligne.

### 6.2 Arborescence du dépôt `yeppa-sauver-voltea`

```
index.html                 page d'accueil + connexion (prof / élève)
prof/index.html            console professeur (parties, groupes, suivi, évaluation)
prof/seance/index.html     pilotage et projection (minuteur, assemblée)
eleve/index.html           console élève
assets/css/                accueil.css, prof.css, eleve.css, projection.css, impression.css
assets/js/
  config.js  sb.js         (repris de République)
  tirage.js                (adapté : groupes × experts)
  metier/voltea.js         (nouveau : moteur de calcul)
  correction.js            (adapté : calculs + cohérence)
  seance.js                (nouveau : machine à états, minuteur, Realtime)
  fiches.js                (nouveau : rendu générique des fiches depuis fiches.json, coédition)
  prof.js  eleve.js  projection.js
docs/                      dossier-maitre.md, ce cahier des charges, maquettes
contenu/                   JSON générés (non publiés)
scripts/                   construire-contenu, verifier-contenu, generer-sql-contenu,
                           dev-server, preparer-base-locale, tester-sql, tester-metier,
                           tester-correction, tester-tirage
supabase/                  01-sauver-voltea.sql, 02-contenu.sql, 03-console-prof.sql,
                           04-forfaits.sql, 05-mode-demo.sql, 06-seance-temps-reel.sql,
                           tests/, LISEZMOI.md
vercel.json  .vercelignore  package.json  CLAUDE.md  README.md
```

`docs/`, `contenu/`, `scripts/`, `supabase/` sont exclus du déploiement (`.vercelignore`).

### 6.3 Synchronisation et coédition

- **Fiches individuelles** : une ligne par élève, autosauvegarde regroupée (≈ 1,5 s après la dernière frappe), envoi de secours `keepalive` à la fermeture (repris de StartUp Resto).
- **Fiches collectives** : une ligne par groupe et par fiche ; contenu `jsonb` découpé en **champs** ; chaque écriture envoie `{champ, valeur, version_lue}` ; la fonction refuse si la version du champ a changé (`conflit`) et renvoie la valeur actuelle → le client fusionne (champ non modifié localement : remplacé ; modifié : choix proposé). Pas d'écrasement silencieux.
- **Temps réel** : canal Supabase Realtime par partie (`sv:partie:<id>`) pour l'état de séance et par groupe (`sv:groupe:<id>`) pour les fiches et la présence ; les élèves reçoivent seulement des **notifications** (« fiche X modifiée ») puis relisent par RPC, pour que le filtrage reste côté serveur.
- **Reprise** : reconnexion depuis un autre appareil avec le même code ; l'état revient entièrement de la base.

### 6.4 Modèle de données

| Table | Colonnes principales | Remarques |
| --- | --- | --- |
| `public.parties` (commune) | `id`, `activity_slug = 'sauver-voltea'`, `professor_id`, `title`, `class_name`, `status`, `abonnement_id`, `demarree_at` | Créée par `creer_partie` |
| `sv_scenarios` | `version`, `documents jsonb`, `fiches jsonb`, `parametres jsonb`, `corrige jsonb`, `bareme jsonb`, `publie_le` | Dossier maître versionné (admin) |
| `sv_sessions` | `party_id` (PK), `scenario_version`, `instantane jsonb`, `options jsonb` (aide au calcul, durées, barème), `phase`, `debut_phase`, `duree_phase`, `en_pause`, `phases_ouvertes jsonb`, `seance2 jsonb` (ordre, soutenance en cours, tranche) | Instantané figé à la création |
| `sv_documents_partie` | `id`, `party_id`, `doc_cle` ou `nouveau`, `masque`, `titre`, `contenu jsonb`, `fichier_chemin`, `ordre` | Gestion documentaire du professeur |
| `sv_groupes` | `id`, `party_id`, `numero`, `nom` | |
| `sv_joueurs` | `id`, `party_id`, `groupe_id`, `code` (`G1-E2`), `expertise` (1–4), `code_hache`, `code_lisible_chiffre`, `auth_user_id`, `actif`, `derniere_vue` | Aucun nom ; déclencheur « partie démarrée » |
| `sv_fiches` | `id`, `party_id`, `groupe_id`, `joueur_id` (null si collective), `type` (`expertise`, `diagnostic`, `calculs`, `decision`, `oral`, `observation`), `contenu jsonb` (≤ 60 Ko), `versions jsonb` (par champ), `auteurs jsonb`, `statut` (`vide`, `brouillon`, `validee`), `validations jsonb` (par expert), `maj_le` | |
| `sv_verifications` | `fiche_id`, `joueur_id`, `cases jsonb`, `le` | Traçage de l'aide au calcul |
| `sv_evaluations` | `id`, `party_id`, `groupe_id`, `notes jsonb`, `bonus jsonb` (par joueur), `commentaire`, `proposition jsonb`, `valide`, `valide_le` | Visible élève après validation |
| `sv_journal` | `party_id`, `acteur`, `action`, `details jsonb`, `le` | Phases, réouvertures, validations, réinitialisations |

### 6.5 Fonctions SQL (contrat d'API)

| Fonction | Pour qui | Effet |
| --- | --- | --- |
| `sv_prof_moi()` | Professeur | Accès, niveau Démo / Complet, limites |
| `sv_prof_parties()` | Professeur | Liste de ses parties (forfait, démarrée, avancement) |
| `sv_prof_creer_partie(titre, classe, abonnement)` | Professeur | Via `creer_partie` + instantané du scénario |
| `sv_prof_configurer(partie, options)` | Propriétaire | Durées, aide au calcul, barème (avant démarrage) |
| `sv_prof_remplacer_groupes(partie, lignes)` | Propriétaire | Groupes, codes, codes individuels |
| `sv_prof_session(partie)` | Propriétaire | Tableau de bord complet |
| `sv_prof_piloter(partie, commande, args)` | Propriétaire | `demarrer`, `pause`, `reprendre`, `ajouter_temps`, `phase`, `ouvrir_pour_groupe`, `seance2_*` |
| `sv_prof_documents(partie, operations)` | Propriétaire | Masquer, ajouter, modifier un document de partie |
| `sv_prof_fiches(partie, groupe?)` | Propriétaire | Toutes les fiches et leur historique |
| `sv_prof_rouvrir(fiche)` | Propriétaire | Réouverture tracée |
| `sv_prof_corrige(partie)` | Propriétaire | Corrigé de l'instantané |
| `sv_prof_evaluer(partie, groupe, notes, bonus, commentaire, valider, proposition)` | Propriétaire | Contrôle du barème |
| `sv_eleve_connexion(code, code_individuel)` | Élève anonyme | 20 essais / 10 min |
| `sv_eleve_etat()` | Élève | Phase, minuteur, rôle, groupe, coéquipiers (codes et expertises), documents visibles, structure des fiches ouvertes |
| `sv_eleve_fiches()` | Élève | Sa fiche d'expertise, les fiches de son groupe, les fiches d'expertise des coéquipiers (à partir de la phase 3) |
| `sv_eleve_enregistrer(type, champ, valeur, version_lue)` | Élève | Écriture par champ, refus si fiche validée par le professeur |
| `sv_eleve_valider(type, oui)` | Élève | Case de validation de l'expert |
| `sv_eleve_verifier_calculs()` | Élève | Si aide activée : juste / à revoir par case, jamais la valeur |
| `sv_eleve_observer(groupe_observe, contenu)` | Élève | Grille d'observation (séance 2) |
| `sv_eleve_mon_evaluation()` | Élève | Note et commentaire validés |

### 6.6 Interface, thème et accessibilité

- Charte propre à VOLTEA (couche D) : **`docs/charte-graphique.md`**, jetons `docs/charte/tokens.json`, mise en œuvre `assets/css/charte.css`. Univers « salle du conseil / industrie électrique » : marine `#0E2A47`, bleu-vert de marque `#0E7F80`, vert électrique `#18B37E` (décoratif), bouton principal `#0B7A55`, étincelle `#F26B21`, ambre d'alerte `#F2A900`, rouge de perte `#C03535` ; polices Montserrat (titres et chiffres), Lora (voix éditoriale), Source Sans 3 (texte), auto-hébergées ; thèmes clair et sombre ; plans A / B / C identifiés par couleur **et** lettre (jamais la couleur seule).
- **Composants communs** YEPPA réutilisés (`commun/ui/yeppa-ui.css` de StartUp Resto : boutons, cartes, bandeaux de synchro, dialogues, mode sombre).
- Trois mises en page vérifiées à chaque modification : 1920 × 1080 (sans défilement pour le minuteur projeté), 768 × 1024, 390 × 844 (sans défilement horizontal) ; cibles tactiles ≥ 44 px.
- HTML sémantique, contraste AA, navigation clavier, `aria-live` pour minuteur et synchro, `lang="fr"`.
- Textes externalisés dans `locales/fr.json` dès la V1 (mécanisme `i18n.js` de StartUp Resto) pour permettre l'hébreu (RTL) en V2 sans toucher au code.
- Saisie numérique tolérante : « 29 », « 29 M€ », « 29 000 000 », « 3,5 » ou « 3.5 » ; unité affichée à côté du champ.

---

## 7. Sécurité, données personnelles, performance

- **Visibilité côté serveur** : un élève ne peut obtenir, même en appelant l'API directement, ni le corrigé, ni les fiches d'un autre groupe (avant la séance 2, seules les décisions résumées des autres groupes deviennent visibles si le professeur l'active), ni une note non validée, ni un code.
- **Données personnelles** : aucun nom d'élève en base ; aucune adresse e-mail élève ; journal sans donnée nominative ; hébergement Supabase UE.
- **Limites** : contenu d'une fiche ≤ 60 Ko ; 20 tentatives de connexion / 10 min ; fichiers ajoutés ≤ 5 Mo, PDF uniquement, compartiment privé.
- **Forfait expiré** : partie en lecture seule (comportement commun).
- **Performance** : page d'accueil < 500 Ko hors polices ; console élève interactive < 2 s en 4G ; propagation d'un changement de phase < 1 s ; 30 élèves + professeur simultanés par partie sans dégradation ; Lighthouse ≥ 90 en accessibilité et bonnes pratiques.
- **Résilience** : coupure réseau → saisie conservée en mémoire et renvoyée au retour ; bandeau « Hors connexion ».

---

## 8. Environnements, déploiement, qualité

| Environnement | Base | Adresse |
| --- | --- | --- |
| Local | PostgreSQL local (`npm run base-locale` + `npm run dev`) | `localhost:3000` |
| Test | `Yeppa-Knesset-TEST` | aperçus `*.vercel.app` |
| Production | `Yeppa` | domaine définitif |

- Scripts SQL **idempotents**, appliqués à la main : test, vérification des *Advisors* Supabase, puis production (procédure de `supabase/LISEZMOI.md`).
- Tests bloquants avant toute fusion : `tester-metier`, `tester-correction`, `tester-tirage`, `tester-sql` (avec un test par règle d'accès), `verifier-contenu`.
- `CHOIX_TECHNIQUES.md` : chaque choix et chaque fichier modifié consignés (pratique de StartUp Resto).
- `CLAUDE.md` du dépôt reprenant les règles de République (langue, contenu, Supabase, CSP, trois mises en page, pas de nom d'élève).
- Messages de commit en anglais, impératif, une ligne.

---

## 9. Critères de recette

| ID | Critère |
| --- | --- |
| V01 | Un professeur ayant l'activité crée une partie ; elle consomme une place du forfait et apparaît dans « Mes parties » sur un autre navigateur. |
| V02 | Une liste de 24 élèves est répartie en 6 groupes × 4 experts ; les noms n'apparaissent dans aucune table Supabase. |
| V03 | Les étiquettes de connexion s'impriment ; un code réinitialisé fonctionne sans perte de production. |
| V04 | Un compte démo est limité à 1 groupe et 4 élèves par la base, même en appelant l'API directement. |
| V05 | Le professeur change de phase : tous les postes élèves et la projection basculent en moins d'une seconde ; les minuteurs affichent le même temps restant (± 1 s). |
| V06 | Pause, +2 min et ouverture d'une phase pour un seul groupe fonctionnent. |
| V07 | Les cinq documents s'affichent en HTML, lisibles aux trois formats, avec la mention « fictif ». |
| V08 | Le professeur masque un document et en ajoute un (texte et PDF) : seuls les élèves de sa partie le voient. |
| V09 | Deux élèves d'un même groupe modifient la même fiche : aucun écrasement silencieux ; chaque champ montre son auteur. |
| V10 | Un élève reprend son travail depuis un autre appareil et retrouve son état. |
| V11 | `metier/voltea.js` retrouve toutes les valeurs du § 5.3. |
| V12 | Aide au calcul désactivée : aucune indication de justesse ; activée : juste / à revoir sans valeur, vérifications tracées. |
| V13 | Le corrigé n'est jamais renvoyé par une fonction appelée avec une session élève (test SQL). |
| V14 | La correction proposée détecte l'investissement soustrait du résultat, l'oubli des 132 M€ et la confusion € / M€. |
| V15 | Une note hors barème est refusée ; une évaluation non validée est invisible pour l'élève ; une fiche validée est verrouillée. |
| V16 | Séance 2 : ordre de passage, chrono 5 × 1 min avec dépassement, grille d'observation et notation de l'oral fonctionnent. |
| V17 | Le tableau comparatif de classe affiche le plan, la priorité et les chiffres de chaque groupe. |
| V18 | Une correction du dossier maître ne modifie pas une partie déjà créée. |
| V19 | Exports CSV avec noms réinjectés depuis le navigateur du professeur ; impression des fiches d'un groupe. |
| V20 | Une partie démarrée ne peut plus être supprimée, seulement archivée. |
| V21 | Lighthouse ≥ 90 (accessibilité, bonnes pratiques) ; aucune erreur CSP en console. |

---

## 10. Lots de livraison

| Lot | Contenu | Dépend de |
| --- | --- | --- |
| 1 | Dépôt, `CLAUDE.md`, page d'accueil et connexion (reprise République), mode démo branché | — |
| 2 | `docs/dossier-maitre.md`, chaîne de contenu, `metier/voltea.js` et ses tests | — |
| 3 | Migration `sv_*`, fonctions, tests SQL ; application sur la base de test | 2 |
| 4 | Console professeur : parties, forfaits, groupes, tirage, codes, impression | 3 |
| 5 | Console élève : documents, fiche d'expertise, fiches collectives coéditées | 3 |
| 6 | Machine à états, minuteur, Realtime, mode projection | 4, 5 |
| 7 | Suivi, correction proposée, évaluation | 5 |
| 8 | Séance 2 : assemblée, grille d'observation, tableau comparatif | 6, 7 |
| 9 | Gestion documentaire professeur, exports, impression du dossier | 4 |
| 10 | Recette complète (§ 9), mise en production, entrée au catalogue et forfait | tous |

Une **démo jouable** (lots 1, 2, 3, 5 et un minuteur simple) peut être présentée avant les lots 7 à 9.

---

## 11. Décisions à valider avant le codage

1. ~~**Domaine**~~ — **Décidé le 2 décembre 2026 : `sauvervoltea.yeppa.fr`.**
2. ~~**Identification élève**~~ — **Décidé le 2 décembre 2026 : codes de comité `G1-E2` sans nom (modèle République).**
3. **Choix des experts** : imposé par le tirage du professeur, ou choisi par le groupe en phase 1 ?
4. **Aide au calcul** : désactivée par défaut (recommandé) ?
5. **Évaluation** : note de groupe seule, ou bonus individuel sur la fiche d'expertise ?
6. **Visibilité inter-groupes** : les fiches des autres groupes deviennent-elles lisibles en séance 2 ?
7. **Forfait** : activité vendue séparément (« forfait VOLTEA ») ou incluse dans un pack SES avec StartUp Resto ?
8. ~~**Charte graphique**~~ — **Décidé le 2 décembre 2026 : `docs/charte-graphique.md`, appliquée à l'accueil.**
9. **Variantes chiffrées** (V1.1) et **hébreu** (V2) : confirmer qu'ils restent hors V1.

---

## Annexe — Correspondance dossier papier → application

| Dossier papier | Application |
| --- | --- |
| Page de garde, mode d'emploi | Accueil élève + écran « Mission » |
| Répartition des expertises | Tirage professeur, rôle affiché à l'élève |
| Déroulement de la séance (tableau des temps) | Machine à états + minuteur partagé |
| Documents 1 à 5 | Écran « Documents », HTML structuré, gestion documentaire |
| Travail des experts 1 à 4 | Partie spécifique de la fiche d'expertise |
| Fiche individuelle d'expertise | Fiche `expertise` (individuelle) |
| Fiche collective 01 | Fiche `diagnostic` + validations |
| Fiche collective 02 | Fiche `calculs` + aide au calcul + correction proposée |
| Fiche collective 03 | Fiche `decision` + validations + dissidence |
| Séance suivante — plan oral | Fiche `oral` + chrono de soutenance |
| Grille d'observation des actionnaires | Fiche `observation` (séance 2) |
| Annexe corrigée professeur | `sv_prof_corrige`, recalculée par le moteur, jamais servie aux élèves |
| Barème indicatif / 20 | `bareme.json`, modifiable par partie, contrôlé par la base |
