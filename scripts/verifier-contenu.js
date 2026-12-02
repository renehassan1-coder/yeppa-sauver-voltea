#!/usr/bin/env node
// Contrôle bloquant des données de l'activité (contenu/). Échoue au premier jeu d'erreurs.
// Le corrigé du dossier maître est RECALCULÉ par le moteur (assets/js/metier/voltea.js) :
// une coquille dans un tableau du dossier ou dans une formule du moteur bloque la publication.
'use strict';

const fs = require('fs');
const path = require('path');
const M = require('../assets/js/metier/voltea.js');

const DOSSIER = path.join(__dirname, '..', 'contenu');
const lire = (f) => JSON.parse(fs.readFileSync(path.join(DOSSIER, f), 'utf8'));

const erreurs = [];
const verifier = (condition, message) => { if (!condition) erreurs.push(message); };

const identite = lire('identite.json');
const { documents } = lire('documents.json');
const { fiches } = lire('fiches.json');
const scenario = lire('scenario.json');
const corrige = lire('corrige.json');
const bareme = lire('bareme.json');
const p = scenario.parametres;
const PLANS = M.PLANS;

// ---------- Identité ----------
verifier(identite.fictif === true, 'identité : le cas doit être marqué fictif');
verifier(/n’existe pas|fictive?s?/i.test(identite.avertissement), 'identité : l’avertissement doit dire que l’entreprise est fictive');
for (const cle of ['nom', 'signature', 'sousTitre', 'mission', 'public', 'version']) verifier(identite[cle], `identité : « ${cle} » manquant`);

// ---------- Séance : phases contiguës, 90 minutes ----------
let fin = 0;
for (const ph of identite.phases) {
  verifier(ph.debut === fin, `séance : la phase « ${ph.cle} » doit commencer à ${fin} min`);
  verifier(ph.duree > 0, `séance : durée nulle pour « ${ph.cle} »`);
  fin = ph.fin;
}
verifier(fin === 90, `séance : les phases doivent totaliser 90 minutes (${fin} trouvées)`);
verifier(new Set(identite.phases.map((x) => x.cle)).size === identite.phases.length, 'séance : clés de phase en double');
verifier(identite.soutenance.tranches.length === 5, 'soutenance : cinq tranches d’une minute attendues');

// ---------- Expertises ↔ documents ----------
verifier(documents.length === 5 && documents.every((d, i) => d.numero === i + 1), 'documents : numéros 1 à 5 attendus, dans l’ordre');
verifier(documents[0] && documents[0].expert === null, 'document 1 : commun à tous les experts');
verifier(identite.expertises.length === 4, 'expertises : quatre experts attendus');
for (const e of identite.expertises) {
  const d = documents.find((x) => x.numero === e.document);
  verifier(d && d.expert === e.expert, `expertise ${e.expert} : le document ${e.document} doit lui être attribué`);
}

// ---------- Paramètres ----------
const CLES_PLAN = ['nom', 'description', 'prix', 'coutVariable', 'chargesFixesSupp', 'investissement', 'ventesFavorable', 'ventesPrudent', 'variationEmploi', 'emissionsParVoiture'];
for (const c of PLANS) {
  const x = p.plans[c];
  verifier(x, `plan ${c} absent`);
  if (!x) continue;
  for (const k of CLES_PLAN) verifier(x[k] !== undefined && x[k] !== null && x[k] !== '', `plan ${c} : « ${k} » manquant`);
  verifier(x.investissement <= p.enveloppeInvestissement, `plan ${c} : investissement supérieur à l’enveloppe`);
  verifier(x.prix > x.coutVariable, `plan ${c} : la marge unitaire doit être positive`);
  verifier(x.ventesFavorable > x.ventesPrudent, `plan ${c} : le scénario favorable doit dépasser le prudent`);
}

// ---------- Corrigé recalculé par le moteur ----------
const calcule = M.corrige(p);
// Comparaison à la précision écrite dans le dossier (ex. « 14,3 % » → une décimale)
function egal(attendu, valeurMoteur) {
  const { valeur, unite } = attendu;
  let v = valeurMoteur;
  if (unite === 'M€') v = valeurMoteur / 1e6;
  if (unite === '%') v = valeurMoteur * 100;
  const decimales = (String(valeur).split('.')[1] || '').length;
  return Math.abs(Number(v.toFixed(decimales)) - valeur) < 1e-9;
}
for (const [cle, attendu] of Object.entries(corrige.controles.diagnostic)) {
  const v = calcule.diagnostic[cle];
  verifier(v !== undefined, `corrigé : contrôle inconnu « ${cle} »`);
  if (cle === 'partDeMarche2025' || cle === 'partDeMarche2026') {
    verifier(v !== undefined && egal(attendu, v), `corrigé : ${cle} = ${attendu.valeur} ${attendu.unite} dans le dossier, ${(v * 100).toFixed(3)} % calculé`);
  } else {
    verifier(v !== undefined && egal(attendu, v), `corrigé : ${cle} = ${attendu.valeur} ${attendu.unite} dans le dossier, ${v} calculé`);
  }
}
for (const c of PLANS) {
  for (const [cle, attendu] of Object.entries(corrige.controles.plans[c])) {
    const v = calcule.plans[c][cle];
    verifier(v !== undefined && egal(attendu, v), `corrigé : plan ${c}, ${cle} = ${attendu.valeur} ${attendu.unite} dans le dossier, ${v} calculé`);
  }
  for (const cle of ['marge', 'chargesFixes', 'resultatFavorable', 'resultatPrudent', 'ecart', 'investissement', 'seuil', 'emploi', 'emissionsFavorable', 'emissionsPrudent']) {
    verifier(corrige.controles.plans[c][cle], `corrigé : plan ${c}, la valeur « ${cle} » doit figurer dans l’annexe`);
  }
}
// La phrase du corrigé (« le plan B est le seul… ») doit rester vraie
const texteCorrige = JSON.stringify(corrige.sections);
const seulRentable = calcule.synthese.rentablesScenarioPrudent;
verifier(seulRentable.length === 1 && texteCorrige.includes(`plan ${seulRentable[0]} est le seul`),
  `corrigé : l’annexe doit nommer le seul plan rentable en scénario prudent (calculé : ${seulRentable.join(', ') || 'aucun'})`);

// ---------- Chiffres des documents : tous issus des paramètres ou du diagnostic ----------
// Nombres d'un texte, normalisés (« 1 400 000 » → « 1400000 », « 5,8 » reste « 5,8 », signe ignoré).
// Les renvois (« Expert 2 », « document 5 », « CO₂ ») ne sont pas des chiffres du scénario.
const nombres = (t) => String(t)
  .replace(/CO₂e?/g, '').replace(/(Expert|expert|Document|document|documents|phase|Plan|plan) \d/g, '')
  .replace(/(\d)[\s  ](?=\d{3}\b)/g, '$1')
  .match(/\d+(?:,\d+)?/g) || [];
const autorises = new Set(['2025', '2026', '2027', '16']); // années et date de la note
function autoriser(v) {
  const a = Math.abs(v);
  autorises.add(String(a).replace('.', ','));
  if (a >= 1e6 && a % 1e5 === 0) autorises.add(String(a / 1e6).replace('.', ','));
  if (a % 1000 === 0 && a < 1e5) autorises.add(String(a / 1000).replace('.', ',')); // kg → t
  if (a % 100 === 0 && a < 1e5) autorises.add((a / 1000).toFixed(1).replace('.', ','));
}
for (const [k, v] of Object.entries(p)) if (typeof v === 'number') autoriser(v);
for (const c of PLANS) for (const v of Object.values(p.plans[c])) if (typeof v === 'number') autoriser(v);
for (const v of Object.values(calcule.diagnostic)) if (typeof v === 'number' && Number.isInteger(v)) autoriser(v);
for (const d of documents) {
  const texteDoc = JSON.stringify(d.blocs) + ' ' + d.titre + ' ' + d.service + ' ' + d.chapeau;
  for (const n of nombres(texteDoc)) verifier(autorises.has(n), `document ${d.numero} : le nombre « ${n} » ne vient ni des paramètres ni du diagnostic`);
}
// Les paramètres des plans doivent apparaître dans le document 5 (ou le 4 pour l'emploi et les émissions)
const texteDoc = (n) => JSON.stringify(documents[n - 1].blocs);
const d45 = nombres(texteDoc(4) + texteDoc(5));
for (const c of PLANS) {
  for (const k of ['prix', 'coutVariable', 'ventesFavorable', 'ventesPrudent']) {
    verifier(d45.includes(String(p.plans[c][k])), `plan ${c} : « ${k} » (${p.plans[c][k]}) absent des documents 4 et 5`);
  }
}

// ---------- Fiches ----------
const PHASES = new Set([...identite.phases.map((x) => x.cle), 'assemblee']);
const TYPES = new Set(['texte', 'court', 'choix', 'validation', 'tableau']);
const attendues = ['expertise', 'diagnostic', 'calculs', 'decision', 'oral', 'observation'];
verifier(JSON.stringify(fiches.map((f) => f.cle)) === JSON.stringify(attendues), `fiches : ${attendues.join(', ')} attendues dans cet ordre`);
for (const f of fiches) {
  const ctx = `fiche ${f.cle}`;
  verifier(['individuelle', 'collective'].includes(f.portee), `${ctx} : portée invalide`);
  verifier(PHASES.has(f.phase), `${ctx} : phase inconnue « ${f.phase} »`);
  const cles = f.sections.flatMap((s) => s.champs.map((c) => c.cle));
  verifier(cles.length > 0, `${ctx} : aucun champ`);
  verifier(new Set(cles).size === cles.length, `${ctx} : clé de champ en double`);
  for (const c of f.sections.flatMap((s) => s.champs)) {
    verifier(TYPES.has(c.type), `${ctx} : type inconnu « ${c.type} » pour ${c.cle}`);
    if (c.type === 'choix') verifier(Array.isArray(c.options) && c.options.length >= 2, `${ctx} : choix « ${c.cle} » sans options`);
    if (c.type === 'choix' && c.cle === 'plan') verifier(c.options.join() === PLANS.join(), `${ctx} : le choix du plan doit proposer A, B, C`);
    if (c.type === 'validation') verifier(c.options.join() === '1,2,3,4', `${ctx} : la validation doit concerner les experts 1 à 4`);
    if (c.type === 'tableau') {
      const lignes = c.lignes.map((l) => `${l.cle}:${l.unite}`).join();
      const moteur = M.LIGNES_CALCULS.map((l) => `${l.cle}:${l.unite}`).join();
      verifier(lignes === moteur, `${ctx} : les lignes du tableau (${lignes}) doivent être celles du moteur (${moteur})`);
    }
  }
}
const expertiseRetenue = fiches.find((f) => f.cle === 'diagnostic').sections[0].champs.map((c) => c.expert);
verifier(expertiseRetenue.join() === '1,2,3,4', 'fiche diagnostic : une ligne « ce que nous retenons » par expert, de 1 à 4');

// ---------- Barème ----------
verifier(bareme.total === 20, `barème : total de ${bareme.total} au lieu de 20`);
verifier(new Set(bareme.criteres.map((c) => c.cle)).size === bareme.criteres.length, 'barème : clé en double');
verifier(bareme.criteres.every((c) => Number.isInteger(c.points) && c.points > 0), 'barème : points entiers positifs attendus');

// ---------- Page d'accueil : textes repris du dossier maître ----------
// L'accueil est une page statique (maquette validée) : on vérifie qu'elle reste fidèle au dossier
// (sous-titre, plans et leurs descriptions, durée de la séance, durée de la soutenance, mention fictive).
const accueil = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scriptAccueil = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'accueil.js'), 'utf8');
verifier(accueil.includes(identite.sousTitre), `accueil : le sous-titre doit être « ${identite.sousTitre} »`);
for (const c of PLANS) {
  verifier(accueil.includes(p.plans[c].nom), `accueil : le nom du plan ${c} (« ${p.plans[c].nom} ») doit figurer sur la page`);
  verifier(scriptAccueil.includes(p.plans[c].description), `accueil : la description du plan ${c} doit être celle du document 5`);
}
const dureeSeance = identite.phases[identite.phases.length - 1].fin;
verifier(accueil.includes(`${dureeSeance} min de travail`), `accueil : la durée de travail doit être de ${dureeSeance} min (fin de la dernière phase)`);
const dureeOral = (identite.format.match(/oral de (\d+) minutes/) || [])[1];
verifier(!!dureeOral && accueil.includes(`Soutenance de ${dureeOral} min`), `accueil : la soutenance doit durer ${dureeOral} min, comme dans le dossier`);
verifier(/données fictives/.test(accueil), 'accueil : la mention « données fictives » doit figurer sur la page');

// ---------- Bilan ----------
if (erreurs.length) {
  console.error(`✗ ${erreurs.length} erreur(s) dans le contenu :`);
  for (const e of erreurs) console.error('  - ' + e);
  process.exit(1);
}
console.log(`✓ Contenu vérifié : corrigé recalculé par le moteur ${M.VERSION}, ${documents.length} documents, ${fiches.length} fiches, barème sur 20.`);
