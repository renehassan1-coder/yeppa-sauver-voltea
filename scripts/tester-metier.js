#!/usr/bin/env node
// Tests du moteur de calcul (assets/js/metier/voltea.js) sur le scénario de référence.
// Les valeurs attendues sont celles de l'annexe corrigée du dossier (cahier des charges, § 5.3).
'use strict';

const assert = require('assert');
const path = require('path');
const M = require('../assets/js/metier/voltea.js');
const p = require(path.join(__dirname, '..', 'contenu', 'scenario.json')).parametres;

let n = 0;
const echecs = [];
function test(nom, f) {
  n++;
  try { f(); } catch (e) { echecs.push(`${nom} : ${e.message}`); }
}
const egal = (a, b, m) => assert.strictEqual(a, b, m || `${a} ≠ ${b}`);
const proche = (a, b, d) => assert.ok(Math.abs(a - b) < (d || 1e-9), `${a} ≠ ${b}`);
const Me = 1e6;

// ---------- Formules de base ----------
test('marge', () => egal(M.marge(30000, 24000), 6000));
test('résultat', () => egal(M.resultat(20000, 30000, 24000, 132 * Me), -12 * Me));
test('seuil arrondi au véhicule supérieur', () => egal(M.seuilRentabilite(141 * Me, 8500), 16589));
test('seuil exact', () => egal(M.seuilRentabilite(132 * Me, 6000), 22000));
test('seuil sans marge', () => egal(M.seuilRentabilite(1, 0), Infinity));
test('émissions en tonnes, sans erreur flottante', () => egal(M.emissionsTonnes(17000, 5200), 88400));

// ---------- Diagnostic (documents 2 et 3) ----------
const d = M.diagnostic(p);
test('résultat 2026', () => egal(d.resultat2026, -12 * Me));
test('résultat 2027 sans changement', () => egal(d.resultat2027SansStrategie, -18 * Me));
test('seuil 2026', () => egal(d.seuil2026, 22000));
test('chiffre d’affaires 2026', () => egal(d.chiffreAffaires2026, 600 * Me));
test('croissance du marché', () => egal(Number((d.croissanceMarche * 100).toFixed(1)), 14.3));
test('hausse du marché', () => egal(d.hausseMarche, 200000));
test('évolution des ventes', () => egal(Number((d.evolutionVentes * 100).toFixed(1)), -9.1));
test('part de marché 2025', () => egal(Number((d.partDeMarche2025 * 100).toFixed(2)), 1.57));
test('part de marché 2026', () => egal(Number((d.partDeMarche2026 * 100).toFixed(2)), 1.25));
test('écart de prix', () => { egal(d.ecartPrix2025, 1500); egal(d.ecartPrix2026, 2500); });
test('émissions 2026', () => egal(d.emissions2026, 120000));

// ---------- Plans (documents 4 et 5) ----------
const t = M.tableauPlans(p);
const ATTENDU = {
  A: { marge: 6000, chargesFixes: 138 * Me, resultatFavorable: 12 * Me, resultatPrudent: -18 * Me, ecart: 30 * Me, investissement: 8 * Me, seuil: 23000, emploi: 540, emissionsFavorable: 145000, emissionsPrudent: 116000 },
  B: { marge: 8500, chargesFixes: 141 * Me, resultatFavorable: 29 * Me, resultatPrudent: 3.5 * Me, ecart: 25.5 * Me, investissement: 20 * Me, seuil: 16589, emploi: 470, emissionsFavorable: 104000, emissionsPrudent: 88400 },
  C: { marge: 8000, chargesFixes: 150 * Me, resultatFavorable: 26 * Me, resultatPrudent: -22 * Me, ecart: 48 * Me, investissement: 25 * Me, seuil: 18750, emploi: 530, emissionsFavorable: 88000, emissionsPrudent: 64000 },
};
for (const c of M.PLANS) {
  for (const [cle, v] of Object.entries(ATTENDU[c])) test(`plan ${c} : ${cle}`, () => egal(t[c][cle], v));
}
test('tous les plans dans l’enveloppe', () => assert.ok(M.PLANS.every((c) => t[c].dansEnveloppe)));

const s = M.corrige(p).synthese;
test('seul le plan B est rentable en scénario prudent', () => egal(s.rentablesScenarioPrudent.join(), 'B'));
test('écart le plus élevé : plan C', () => egal(s.ecartLePlusEleve, 'C'));
test('meilleur résultat favorable : plan B', () => egal(s.meilleurResultatFavorable, 'B'));
test('meilleures émissions par voiture : plan C', () => egal(s.meilleuresEmissionsParVoiture, 'C'));

// ---------- Aucun chiffre en dur : un autre scénario donne d'autres résultats ----------
test('le moteur suit les paramètres', () => {
  const q = JSON.parse(JSON.stringify(p));
  q.chargesFixes2026 = 100 * Me;
  q.plans.A.prix = 29000;
  const u = M.tableauPlans(q);
  egal(u.A.chargesFixes, 106 * Me);
  egal(u.A.resultatFavorable, 25000 * 7000 - 106 * Me);
});

// ---------- Lecture des saisies ----------
const lu = (x, u) => M.versUnite(x, u);
test('« 29 » en M€', () => egal(lu('29', 'M€'), 29));
test('« 29 M€ »', () => egal(lu('29 M€', 'M€'), 29));
test('« 29 000 000 » ramené en M€', () => egal(lu('29 000 000', 'M€'), 29));
test('« +3,5 »', () => egal(lu('+3,5', 'M€'), 3.5));
test('« 3.5 »', () => egal(lu('3.5', 'M€'), 3.5));
test('« −18 » (signe moins typographique)', () => egal(lu('−18', 'M€'), -18));
test('« 6 000 € »', () => egal(lu('6 000 €', '€'), 6000));
test('« 8 500 » avec espace insécable', () => egal(lu('8 500', '€'), 8500));
test('« 6,000 » à l’anglaise', () => egal(lu('6,000', '€'), 6000));
test('vide', () => egal(lu('', 'M€'), null));
test('illisible', () => egal(lu('beaucoup', 'M€'), null));

// ---------- Vérification du tableau de la fiche 02 ----------
const juste = {
  marge: { A: '6 000', B: '8500', C: '8000 €' },
  chargesFixes: { A: '138', B: '141 M€', C: '150' },
  resultatFavorable: { A: '+12', B: '29', C: '26' },
  resultatPrudent: { A: '−18', B: '3,5', C: '-22' },
  investissement: { A: '8', B: '20', C: '25' },
};
test('tableau juste : 15 / 15', () => { const r = M.verifierCalculs(p, juste); egal(r.justes, 15); egal(r.remplies, 15); egal(r.total, 15); });
test('tableau vide', () => { const r = M.verifierCalculs(p, {}); egal(r.justes, 0); egal(r.remplies, 0); egal(r.cases.marge.A.statut, 'vide'); });
const erreurDe = (ligne, plan, valeur) => {
  const saisie = JSON.parse(JSON.stringify(juste));
  saisie[ligne][plan] = valeur;
  const c = M.verifierCalculs(p, saisie).cases[ligne][plan];
  return c.statut + (c.erreur ? ':' + c.erreur : '');
};
test('investissement soustrait du résultat (B prudent : 3,5 − 20)', () => egal(erreurDe('resultatPrudent', 'B', '-16,5'), 'a_revoir:investissement_soustrait'));
test('132 M€ oubliés dans les charges fixes', () => egal(erreurDe('chargesFixes', 'C', '18'), 'a_revoir:charges_fixes_2026_oubliees'));
test('132 M€ oubliés dans le résultat (A favorable : 150 − 6)', () => egal(erreurDe('resultatFavorable', 'A', '144'), 'a_revoir:charges_fixes_2026_oubliees'));
test('toutes les charges fixes oubliées', () => egal(erreurDe('resultatFavorable', 'B', '170'), 'a_revoir:charges_fixes_oubliees'));
test('coût variable oublié', () => egal(erreurDe('resultatPrudent', 'B', '369'), 'a_revoir:cout_variable_oublie'));
test('scénarios inversés', () => egal(erreurDe('resultatPrudent', 'C', '26'), 'a_revoir:scenario_inverse'));
test('erreur de signe', () => egal(erreurDe('resultatPrudent', 'A', '18'), 'a_revoir:signe'));
test('marge écrite en milliers', () => egal(erreurDe('marge', 'B', '8,5'), 'a_revoir:unite'));
test('erreur quelconque', () => egal(erreurDe('marge', 'C', '7000'), 'a_revoir'));
test('tolérance d’arrondi en M€', () => egal(erreurDe('resultatPrudent', 'B', '3,54'), 'juste'));
test('la vérification ne divulgue jamais la valeur juste', () => {
  const r = M.verifierCalculs(p, { marge: { A: '1' } });
  assert.ok(!JSON.stringify(r).includes('6000'));
});

// ---------- Formatage ----------
test('format M€ avec signe', () => egal(M.format.millions(3.5 * Me, true), '+3,5 M€'));
test('format M€ négatif', () => egal(M.format.millions(-22 * Me), '−22 M€'));
test('format euros', () => egal(M.format.euros(8500), '8 500 €'));
test('format pourcentage', () => egal(M.format.pourcent(0.142857), '14,3 %'));
test('format tonnes', () => egal(M.format.tonnes(88400), '88 400 t'));

if (echecs.length) {
  console.error(`✗ ${echecs.length} / ${n} test(s) en échec :`);
  for (const e of echecs) console.error('  - ' + e);
  process.exit(1);
}
console.log(`✓ Moteur de calcul : ${n} tests réussis (version ${M.VERSION}).`);
