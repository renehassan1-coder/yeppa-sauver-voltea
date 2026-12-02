# Sauver VOLTEA — Dossier maître

<!--
Source unique du contenu de l'activité. Ne jamais modifier contenu/*.json à la main :
corriger ce fichier puis lancer « npm run contenu » (construction, contrôle bloquant, SQL).

Conventions lues par scripts/construire-contenu.js
  - « ## Partie … » : grandes parties ; « ### » : document, fiche ou table de paramètres ; « #### » : intertitre.
  - « @cle: valeur » : métadonnée du bloc courant.
  - Dans les documents : paragraphe simple ; « > » citation ; « - » liste ; « 1. » consigne numérotée ;
    « !formule », « !important », « !consigne », « !note » : encadrés ; tableaux Markdown.
  - Dans les fiches : « - `cle` [type] Libellé — aide » ; types : texte, court, choix(…), validation(…), tableau.
  - « **gras** » est autorisé ; aucun HTML.
-->

## Partie 0 — Identité

| clé | valeur |
| --- | --- |
| nom | Sauver VOLTEA |
| signature | Décider • Calculer • Défendre |
| sousTitre | Décider, calculer et défendre une stratégie d’entreprise |
| accroche | Vous êtes le comité de direction d’un constructeur automobile en crise. |
| mission | Vous êtes le comité de direction d’un constructeur automobile. Votre objectif est de proposer une stratégie économiquement crédible pour 2027. |
| public | Première spécialité SES |
| organisation | 6 groupes de 4 élèves |
| format | 1 h 30 de travail, puis un oral de 5 minutes à la séance suivante |
| avertissement | Les informations économiques sont inventées à des fins pédagogiques. La société VOLTEA n’existe pas dans ce scénario. |
| version | 2026-12-02 |

## Partie I — Mode d’emploi

### Contexte

**Contexte.** En novembre 2026, VOLTEA, constructeur fictif de véhicules électriques implanté en France, traverse une crise de compétitivité. Les ventes reculent, les concurrents proposent des modèles moins chers et l’entreprise a perdu 12 millions d’euros en 2026.

**Mandat.** Le conseil d’administration vous demande de choisir une orientation pour 2027. Trois plans sont proposés. Vous devez argumenter le choix, le confronter à des calculs et prendre en compte l’emploi, l’environnement et les risques.

### Expertises

| expert | expertise | document | courte |
| --- | --- | --- | --- |
| 1 | Marché et concurrence | 2 | Marché / concurrence |
| 2 | Situation financière | 3 | Coûts / résultat |
| 3 | Emploi et environnement | 4 | Emploi / environnement |
| 4 | Comparaison des stratégies | 5 | Choix stratégiques |

Le document 1 est lu collectivement. Tous les élèves ont accès à tous les documents : la répartition sert à organiser le travail, pas à cloisonner les informations.

### Séance

| phase | début | fin | étape | production |
| --- | --- | --- | --- | --- |
| mission | 0 | 8 | Mission et répartition | Lecture commune et choix des experts |
| analyse | 8 | 25 | Analyse individuelle | Une fiche d’expertise par élève |
| synthese | 25 | 43 | Synthèse interne | Diagnostic validé par les quatre membres |
| calculs | 43 | 60 | Calculs et comparaison | Deux scénarios pour chaque plan |
| decision | 60 | 78 | Conseil de direction | Choix et validation collective |
| oral | 78 | 90 | Préparation orale | Argumentaire et rôles pour la soutenance |

!important À rendre en fin de séance : 4 fiches d’expertise, 1 diagnostic collectif, 1 tableau de calculs, 1 fiche de décision et le plan de soutenance.

### Soutenance

| minute | responsable | intervention |
| --- | --- | --- |
| 1 | Expert 1 | Diagnostic : marché, concurrence et problème principal |
| 2 | Expert 2 | Choix du plan et calculs qui le justifient |
| 3 | Expert 3 | Conséquences sur l’emploi et l’environnement |
| 4 | Expert 4 | Risques du plan et perspectives pour VOLTEA |
| 5 | Actionnaires / comité | Une objection et la réponse du groupe |

Les cinq autres groupes jouent les actionnaires et questionnent chaque comité. Pendant les autres soutenances, chacun note si la stratégie annoncée est cohérente avec les données et pose une question précise.

## Partie II — Documents

### Document 1 — Note de la direction générale
@expert: tous
@service: VOLTEA — Direction générale | Note interne confidentielle | 16 novembre 2026
@chapeau: Document commun aux quatre élèves du comité.

> Les difficultés financières de VOLTEA menacent notre capacité à investir et à conserver notre position sur le marché automobile. Notre entreprise emploie 520 salariés et possède une usine en France. Malgré nos efforts, nous avons enregistré une perte de 12 millions d’euros en 2026.

> Le conseil d’administration vous demande de proposer une stratégie pour 2027. Trois orientations sont à l’étude : rendre nos véhicules plus accessibles, améliorer notre productivité ou miser sur l’innovation. Une enveloppe exceptionnelle de 25 millions d’euros maximum est disponible pour l’investissement initial.

> Votre plan doit être économiquement crédible, prendre en compte ses conséquences sociales et environnementales et viser un retour à un résultat positif dès 2027. Vous devrez expliquer ses avantages, mais aussi ses risques.

La direction générale de VOLTEA

### Document 2 — Un marché en croissance, mais des ventes en baisse
@expert: 1
@service: Service des études de marché

Le marché européen des voitures électriques progresse, mais VOLTEA perd des clients au profit de concurrents proposant des véhicules moins chers.

| Indicateur | 2025 | 2026 |
| --- | --- | --- |
| Marché européen (véhicules) | 1 400 000 | 1 600 000 |
| Ventes de VOLTEA | 22 000 | 20 000 |
| Prix moyen d’une VOLTEA | 30 000 € | 30 000 € |
| Prix moyen des concurrents directs | 28 500 € | 27 500 € |

Une enquête révèle que le prix reste important pour les automobilistes, mais que l’autonomie, la fiabilité et les innovations technologiques influencent également l’achat. Les concurrents investissent dans les batteries et cherchent à réduire leurs coûts de fabrication.

!consigne **Expert 1** — Identifiez deux causes de la perte de compétitivité de VOLTEA. Expliquez pourquoi les ventes de l’entreprise peuvent baisser alors que le marché progresse.

### Document 3 — Pourquoi VOLTEA perd-elle de l’argent ?
@expert: 2
@service: Direction financière

Le service financier présente une version simplifiée du compte de résultat pour 2026. L’entreprise ne vend qu’un modèle de véhicule dans le cadre de cet exercice.

| Donnée | Année 2026 |
| --- | --- |
| Véhicules vendus | 20 000 |
| Prix moyen de vente par véhicule | 30 000 € |
| Coût variable par véhicule | 24 000 € |
| Charges fixes annuelles | 132 M€ |
| Chiffre d’affaires | 600 M€ |
| Résultat annuel | −12 M€ |

#### Comprendre les données

- Les coûts variables changent avec la quantité produite et vendue : composants, batteries, matières premières, etc.
- Les charges fixes ne varient pas avec le nombre de véhicules à court terme : frais administratifs et coûts de structure, notamment.
- Le chiffre d’affaires mesure la valeur des ventes ; le résultat tient compte des coûts.

!formule Résultat = Quantité vendue × (Prix de vente − Coût variable unitaire) − Charges fixes.

Sans stratégie nouvelle, le service financier envisage seulement 19 000 ventes en 2027, avec un prix unitaire, un coût variable unitaire et des charges fixes inchangés.

#### Travail de l’expert 2

1. Expliquez à partir des données de 2026 pourquoi VOLTEA a réalisé une perte de 12 M€.
1. Calculez le résultat prévu en 2027 sans changement de stratégie.
1. Déterminez le nombre minimal de véhicules qu’il faut vendre pour que le résultat ne soit plus négatif, avec les prix et coûts de 2026.

### Document 4 — Emploi et environnement
@expert: 3
@service: Direction des ressources humaines et de l’environnement

L’usine VOLTEA emploie 520 salariés. Les représentants du personnel s’inquiètent des transformations de la production. Parallèlement, l’entreprise s’est engagée à réduire les émissions de gaz à effet de serre associées à la fabrication de ses véhicules.

Les services internes ont estimé les effets possibles des trois orientations stratégiques pour 2027.

| Indicateur | Plan A | Plan B | Plan C |
| --- | --- | --- | --- |
| Variation de l’emploi | +20 | −50 | +10 |
| Émissions de fabrication par voiture | 5,8 t CO₂e | 5,2 t CO₂e | 4,0 t CO₂e |

Actuellement, la fabrication d’un véhicule VOLTEA entraîne en moyenne 6 tonnes de CO₂ équivalent, selon le périmètre simplifié retenu par l’entreprise. Ces chiffres concernent la fabrication, pas les émissions de l’ensemble du cycle de vie.

#### Une amélioration par véhicule suffit-elle ?

La réduction des émissions de fabrication par voiture ne garantit pas que les émissions totales de l’usine diminuent. Pour les calculer, il faut multiplier les émissions par voiture par le nombre de véhicules produits.

!formule Émissions annuelles de fabrication = Nombre de voitures fabriquées × Émissions de fabrication par voiture.

Dans cette étude de cas, on suppose que toutes les voitures fabriquées sont vendues dans l’année. Cette hypothèse permet d’utiliser les prévisions de ventes pour estimer les émissions annuelles.

#### Travail de l’expert 3

1. Comparez les conséquences des trois stratégies sur l’emploi.
1. Comparez les émissions par véhicule. Quelle stratégie obtient le meilleur résultat sur cet indicateur ?
1. Expliquez pourquoi il faut aussi regarder le nombre total de véhicules fabriqués.
1. Présentez au comité un arbitrage possible entre compétitivité, emploi et environnement.

### Document 5 — Trois plans possibles pour 2027
@expert: 4
@service: Direction de la stratégie

Les services de VOLTEA ont élaboré trois plans exclusifs. Chacun suppose un investissement initial et des effets différents sur les ventes et les coûts. Ces estimations sont incertaines.

- **Plan A — Reconquérir le marché.** Baisser les prix, standardiser certains équipements, négocier avec les fournisseurs et augmenter la publicité.
- **Plan B — Gagner en productivité.** Automatiser une partie de l’usine, réorganiser le travail et réduire les coûts de fabrication.
- **Plan C — Miser sur l’innovation.** Améliorer les batteries, réduire les émissions de fabrication et commercialiser un véhicule plus performant, vendu plus cher.

#### Hypothèses comparatives

| Indicateur | Plan A | Plan B | Plan C |
| --- | --- | --- | --- |
| Prix de vente unitaire | 28 000 € | 30 000 € | 33 000 € |
| Coût variable unitaire | 22 000 € | 21 500 € | 25 000 € |
| Charges fixes supplémentaires / an | 6 M€ | 9 M€ | 18 M€ |
| Investissement initial | 8 M€ | 20 M€ | 25 M€ |
| Ventes : scénario favorable | 25 000 | 20 000 | 22 000 |
| Ventes : scénario prudent | 20 000 | 17 000 | 16 000 |

!important Les charges fixes supplémentaires s’ajoutent aux 132 M€ de charges fixes de 2026. Les investissements initiaux sont financés séparément et ne sont pas directement soustraits du résultat annuel dans ce modèle simplifié. On ne calcule ici ni amortissements, ni intérêts, ni impôts.

Les scénarios favorable et prudent sont deux hypothèses de volume de ventes. Ils ne constituent ni des garanties ni des probabilités.

!consigne **Expert 4** — Présentez le mécanisme économique de chaque plan, son investissement et ses risques. Préparez le groupe à comparer les trois résultats financiers.

## Partie III — Fiches

### Fiche expertise — Fiche individuelle d’expertise
@portee: individuelle
@phase: analyse
@intro: À compléter avant la synthèse collective (17 minutes).
@rappel: En phase 3, je dispose de 2 minutes pour présenter mes conclusions, puis je réponds aux questions des autres membres.

#### 1. Deux informations essentielles du document
@aide: Donnez des données chiffrées quand elles existent. Expliquez leur intérêt pour la décision du comité.

- `information1` [texte] Information 1
- `information2` [texte] Information 2

#### 2. Le principal risque, problème ou point d’attention

- `risque` [texte] Le principal risque, problème ou point d’attention

#### 3. Ma recommandation provisoire au comité
@aide: Il ne s’agit pas encore de la décision finale du groupe : formulez un avis justifié par le document.

- `recommandation` [texte] Ma recommandation provisoire

#### 4. Le travail de mon document
@aide: Répondez aux questions de l’encadré « Expert » ou « Travail de l’expert » de votre document.

- `travail` [texte] Mes réponses et mes calculs

### Fiche diagnostic — Notre diagnostic partagé
@portee: collective
@phase: synthese
@intro: Synthèse des documents 2 à 5. Chaque expert parle ; les autres questionnent et complètent.

#### Ce que nous retenons

- `retenu1` [texte] 1 — Marché / concurrence — expert 1
- `retenu2` [texte] 2 — Coûts / résultat — expert 2
- `retenu3` [texte] 3 — Emploi / environnement — expert 3
- `retenu4` [texte] 4 — Choix stratégiques — expert 4

#### Notre diagnostic en trois phrases

- `difficulte` [texte] La difficulté principale
- `causes` [texte] Les causes économiques
- `risque` [texte] Le risque à ne pas négliger

#### Validation de la synthèse
@aide: Chaque membre confirme avoir pu corriger et compléter le diagnostic avant la comparaison des stratégies.

- `validation` [validation(1|2|3|4)] Validation par les quatre experts

### Fiche calculs — Calculer avant de décider
@portee: collective
@phase: calculs
@intro: Chaque groupe compare obligatoirement les trois plans dans les deux scénarios.
@rappel: Résultat = ventes × (prix unitaire − coût variable unitaire) − (132 M€ + charges fixes supplémentaires).

#### Tableau à compléter
@aide: Écrivez les montants en millions d’euros (M€), sauf les prix et coûts unitaires en euros. Dans les tableaux, le résultat comprend les charges fixes mais pas l’investissement initial.

- `tableau` [tableau] Tableau des trois plans

| clé | indicateur | unité |
| --- | --- | --- |
| marge | Marge par voiture : prix − coût variable | € |
| chargesFixes | Charges fixes totales annuelles | M€ |
| resultatFavorable | Résultat : scénario favorable | M€ |
| resultatPrudent | Résultat : scénario prudent | M€ |
| investissement | Investissement initial | M€ |

#### Justifiez les calculs pour une stratégie

- `planDetaille` [choix(A|B|C)] Plan choisi pour le détail du calcul
- `detailFavorable` [texte] Scénario favorable
- `detailPrudent` [texte] Scénario prudent

#### Comparer les risques

- `q1` [texte] Quel plan reste rentable même dans le scénario prudent ?
- `q2` [texte] Quel plan présente l’écart de résultat le plus élevé entre les deux scénarios ? Pourquoi cela peut-il compter pour l’entreprise ?
- `q3` [texte] Pourquoi ne suffit-il pas de choisir le plan dont le résultat favorable est le plus élevé ?

### Fiche decision — Notre décision de comité
@portee: collective
@phase: decision
@intro: Une position argumentée, et non une simple réponse à un QCM.

#### Stratégie choisie

- `plan` [choix(A|B|C)] Stratégie choisie
- `priorite` [choix(rentabilite|emploi|avenir)] Notre priorité

| clé | libellé |
| --- | --- |
| rentabilite | Sécuriser la rentabilité |
| emploi | Préserver l’emploi |
| avenir | Préparer l’avenir environnemental et technologique |

#### Argumentaire de décision

- `pourquoi` [texte] Pourquoi ce plan ?
- `chiffres` [texte] Les deux chiffres les plus convaincants
- `autresPlans` [texte] Pourquoi ne pas retenir les autres plans ?

#### Risques assumés et mesures envisagées

- `inconvenient` [texte] Le principal inconvénient de notre choix
- `mesure` [texte] Comment pourrions-nous limiter ce risque ?

#### Validation par les quatre membres

- `validation` [validation(1|2|3|4)] Validation par les quatre élèves
- `dissidence` [texte] Si un membre n’approuve pas le choix, sa position est expliquée ici

### Fiche oral — Notre préparation orale
@portee: collective
@phase: oral
@intro: Soutenance de 5 minutes devant l’assemblée générale des actionnaires (les cinq autres groupes).

#### Notre préparation orale

- `ouverture` [texte] Notre phrase d’ouverture
- `objection` [texte] L’objection à laquelle nous devons être prêts
- `reponse` [texte] Notre réponse argumentée

### Fiche observation — Grille d’observation des actionnaires
@portee: individuelle
@phase: assemblee
@intro: Pendant les autres soutenances, notez si la stratégie annoncée est cohérente avec les données et posez une question précise.

#### Pour chaque comité

- `plan` [choix(A|B|C)] Plan annoncé
- `argument` [texte] Argument chiffré retenu
- `question` [texte] Question à poser

## Partie IV — Paramètres du scénario

### Plans

| plan | nom | description |
| --- | --- | --- |
| A | Reconquérir le marché | Baisser les prix, standardiser certains équipements, négocier avec les fournisseurs et augmenter la publicité. |
| B | Gagner en productivité | Automatiser une partie de l’usine, réorganiser le travail et réduire les coûts de fabrication. |
| C | Miser sur l’innovation | Améliorer les batteries, réduire les émissions de fabrication et commercialiser un véhicule plus performant, vendu plus cher. |

### Paramètres généraux

| clé | valeur | libellé |
| --- | --- | --- |
| effectif2026 | 520 | Salariés de l’usine en 2026 |
| marche2025 | 1 400 000 | Marché européen 2025 (véhicules) |
| marche2026 | 1 600 000 | Marché européen 2026 (véhicules) |
| ventes2025 | 22 000 | Ventes de VOLTEA en 2025 |
| ventes2026 | 20 000 | Ventes de VOLTEA en 2026 |
| prix2025 | 30 000 € | Prix moyen d’une VOLTEA en 2025 |
| prix2026 | 30 000 € | Prix moyen d’une VOLTEA en 2026 |
| prixConcurrents2025 | 28 500 € | Prix moyen des concurrents directs en 2025 |
| prixConcurrents2026 | 27 500 € | Prix moyen des concurrents directs en 2026 |
| coutVariable2026 | 24 000 € | Coût variable par véhicule en 2026 |
| chargesFixes2026 | 132 M€ | Charges fixes annuelles de 2026 |
| ventes2027SansStrategie | 19 000 | Ventes prévues en 2027 sans stratégie nouvelle |
| emissionsParVoiture2026 | 6 t | Émissions de fabrication par voiture en 2026 (CO₂e) |
| enveloppeInvestissement | 25 M€ | Enveloppe maximale pour l’investissement initial |

### Paramètres des plans

| clé | A | B | C | libellé |
| --- | --- | --- | --- | --- |
| prix | 28 000 € | 30 000 € | 33 000 € | Prix de vente unitaire |
| coutVariable | 22 000 € | 21 500 € | 25 000 € | Coût variable unitaire |
| chargesFixesSupp | 6 M€ | 9 M€ | 18 M€ | Charges fixes supplémentaires par an |
| investissement | 8 M€ | 20 M€ | 25 M€ | Investissement initial |
| ventesFavorable | 25 000 | 20 000 | 22 000 | Ventes : scénario favorable |
| ventesPrudent | 20 000 | 17 000 | 16 000 | Ventes : scénario prudent |
| variationEmploi | +20 | −50 | +10 | Variation de l’emploi |
| emissionsParVoiture | 5,8 t | 5,2 t | 4,0 t | Émissions de fabrication par voiture (CO₂e) |

## Partie V — Annexe professeur

### Corrigé du document 2
@controle: diagnostic

- Le marché augmente de 200 000 unités : (1 600 000 − 1 400 000) / 1 400 000 = +14,3 % environ.
- Les ventes de VOLTEA passent de 22 000 à 20 000 : −9,1 % environ.
- Sa part de marché diminue de 1,57 % en 2025 à 1,25 % en 2026 (−0,32 point).
- L’écart de prix avec les concurrents passe de 1 500 € en 2025 à 2 500 € en 2026. La compétitivité-prix est donc une difficulté plausible, sans exclure d’autres facteurs de compétitivité hors prix.

| contrôle | valeur |
| --- | --- |
| hausseMarche | 200 000 |
| croissanceMarche | 14,3 % |
| evolutionVentes | −9,1 % |
| partDeMarche2025 | 1,57 % |
| partDeMarche2026 | 1,25 % |
| ecartPrix2025 | 1 500 € |
| ecartPrix2026 | 2 500 € |

### Corrigé du document 3
@controle: diagnostic

- Résultat 2026 = 20 000 × (30 000 − 24 000) − 132 000 000 = −12 000 000 €.
- Résultat 2027 sans changement = 19 000 × 6 000 − 132 000 000 = −18 000 000 €.
- Seuil de rentabilité aux conditions de 2026 = 132 000 000 / 6 000 = 22 000 véhicules.

| contrôle | valeur |
| --- | --- |
| marge2026 | 6 000 € |
| chiffreAffaires2026 | 600 M€ |
| resultat2026 | −12 M€ |
| resultat2027SansStrategie | −18 M€ |
| seuil2026 | 22 000 |

### Corrigé financier du document 5
@controle: plans

| Indicateur | Plan A | Plan B | Plan C |
| --- | --- | --- | --- |
| Marge unitaire | 6 000 € | 8 500 € | 8 000 € |
| Charges fixes totales | 138 M€ | 141 M€ | 150 M€ |
| Résultat favorable | +12 M€ | +29 M€ | +26 M€ |
| Résultat prudent | −18 M€ | +3,5 M€ | −22 M€ |
| Écart favorable − prudent | 30 M€ | 25,5 M€ | 48 M€ |
| Investissement initial | 8 M€ | 20 M€ | 25 M€ |
| Seuil de rentabilité (véhicules) | 23 000 | 16 589 | 18 750 |

Le plan B est le seul des trois qui reste bénéficiaire dans le scénario prudent. Il présente aussi le résultat le plus élevé dans le scénario favorable. Le classement financier est donc peu ambigu dans les hypothèses retenues.

### Corrigé du document 4
@controle: plans

Les calculs sont des résultats conditionnels, dépendants des volumes supposés.

| Indicateur | Plan A | Plan B | Plan C |
| --- | --- | --- | --- |
| Emploi en 2027 | 540 | 470 | 530 |
| Émissions annuelles : scénario favorable | 145 000 t | 104 000 t | 88 000 t |
| Émissions annuelles : scénario prudent | 116 000 t | 88 400 t | 64 000 t |

| contrôle | valeur |
| --- | --- |
| emissions2026 | 120 000 t |

Comparaison de référence : en 2026, 20 000 véhicules × 6 t = 120 000 t CO₂e, en supposant une production égale aux ventes. Le plan A peut réduire les émissions par voiture et augmenter les émissions totales si les ventes sont fortes.

### Que vaut une « bonne » décision ?

- Sur les chiffres financiers fournis, le plan B est le choix le plus robuste. Les élèves doivent comprendre pourquoi, sans présenter ces hypothèses comme des certitudes.
- Le plan B prévoit néanmoins 50 suppressions d’emplois. Il faut pouvoir discuter les coûts sociaux et la faisabilité organisationnelle.
- Le plan C a le meilleur résultat environnemental par véhicule et crée 10 emplois, mais demande l’investissement initial le plus élevé et présente un risque important de déficit.
- Le plan A mise sur le volume et crée 20 emplois, mais devient déficitaire si les ventes n’augmentent pas assez.

!important **Point de vigilance** — L’investissement initial n’est pas une charge supplémentaire à soustraire intégralement au résultat 2027. Le modèle simplifié n’inclut pas amortissements, financement, trésorerie ni probabilité des scénarios.

## Partie VI — Barème

| clé | critère | points |
| --- | --- | --- |
| diagnostic | Diagnostic fondé sur les documents | 4 |
| calculs | Exactitude et interprétation des calculs | 5 |
| strategie | Cohérence de la stratégie et prise en compte des risques | 5 |
| decision | Qualité de la décision collective | 3 |
| oral | Clarté et maîtrise de l’oral | 3 |

Organisation de la séance suivante : six soutenances de cinq minutes représentent 30 minutes. Prévoir 10 minutes de synthèse professorale ou de comparaison des stratégies.
