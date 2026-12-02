// Sauver VOLTEA — moteur de calcul (module métier, couche B du moteur YEPPA).
// Fonctions pures : mêmes entrées = mêmes sorties. Aucun chiffre du scénario n'est écrit ici :
// tout vient de l'objet « parametres » de la partie (instantané du dossier maître).
// Unités internes : euros entiers, kilogrammes de CO₂e entiers (pas d'erreur d'arrondi flottant).
// Utilisable dans le navigateur (window.SV_METIER) et sous Node (tests : scripts/tester-metier.js).
(function (racine) {
  'use strict';

  var VERSION = '1.0.0';
  var PLANS = ['A', 'B', 'C'];
  var SCENARIOS = ['favorable', 'prudent'];
  var MILLION = 1000000;

  // ---------- Formules de base ----------
  function marge(prix, coutVariable) { return prix - coutVariable; }
  function resultat(quantite, prix, coutVariable, chargesFixes) {
    return quantite * marge(prix, coutVariable) - chargesFixes;
  }
  // Nombre minimal de véhicules pour un résultat qui n'est plus négatif (résultat ≥ 0)
  function seuilRentabilite(chargesFixes, margeUnitaire) {
    if (!(margeUnitaire > 0)) return Infinity;
    return Math.ceil(chargesFixes / margeUnitaire);
  }
  // Émissions annuelles en tonnes (entrée en kg par voiture)
  function emissionsTonnes(quantite, kgParVoiture) { return quantite * kgParVoiture / 1000; }
  function variation(avant, apres) { return (apres - avant) / avant; }
  function partDeMarche(ventes, marche) { return ventes / marche; }

  // ---------- Scénario VOLTEA ----------
  function plan(p, cle) {
    var x = p.plans && p.plans[cle];
    if (!x) throw new Error('Plan inconnu : ' + cle);
    return x;
  }
  function chargesFixesTotales(p, cle) { return p.chargesFixes2026 + plan(p, cle).chargesFixesSupp; }
  function ventesPlan(p, cle, scenario) {
    var x = plan(p, cle);
    if (scenario === 'favorable') return x.ventesFavorable;
    if (scenario === 'prudent') return x.ventesPrudent;
    throw new Error('Scénario inconnu : ' + scenario);
  }
  function resultatPlan(p, cle, scenario) {
    var x = plan(p, cle);
    return resultat(ventesPlan(p, cle, scenario), x.prix, x.coutVariable, chargesFixesTotales(p, cle));
  }

  // Diagnostic de l'année 2026 (documents 2 et 3)
  function diagnostic(p) {
    var m = marge(p.prix2026, p.coutVariable2026);
    return {
      croissanceMarche: variation(p.marche2025, p.marche2026),
      hausseMarche: p.marche2026 - p.marche2025,
      evolutionVentes: variation(p.ventes2025, p.ventes2026),
      partDeMarche2025: partDeMarche(p.ventes2025, p.marche2025),
      partDeMarche2026: partDeMarche(p.ventes2026, p.marche2026),
      ecartPrix2025: p.prix2025 - p.prixConcurrents2025,
      ecartPrix2026: p.prix2026 - p.prixConcurrents2026,
      marge2026: m,
      chiffreAffaires2026: p.ventes2026 * p.prix2026,
      resultat2026: resultat(p.ventes2026, p.prix2026, p.coutVariable2026, p.chargesFixes2026),
      resultat2027SansStrategie: resultat(p.ventes2027SansStrategie, p.prix2026, p.coutVariable2026, p.chargesFixes2026),
      seuil2026: seuilRentabilite(p.chargesFixes2026, m),
      emissions2026: emissionsTonnes(p.ventes2026, p.emissionsParVoiture2026)
    };
  }

  // Toutes les lignes du corrigé pour les trois plans (document 5 et document 4)
  function tableauPlans(p) {
    var t = {};
    PLANS.forEach(function (cle) {
      var x = plan(p, cle);
      var m = marge(x.prix, x.coutVariable);
      var cf = chargesFixesTotales(p, cle);
      var fav = resultatPlan(p, cle, 'favorable');
      var pru = resultatPlan(p, cle, 'prudent');
      t[cle] = {
        marge: m,
        chargesFixes: cf,
        resultatFavorable: fav,
        resultatPrudent: pru,
        ecart: fav - pru,
        investissement: x.investissement,
        seuil: seuilRentabilite(cf, m),
        emploi: p.effectif2026 + x.variationEmploi,
        variationEmploi: x.variationEmploi,
        emissionsParVoiture: x.emissionsParVoiture,
        emissionsFavorable: emissionsTonnes(x.ventesFavorable, x.emissionsParVoiture),
        emissionsPrudent: emissionsTonnes(x.ventesPrudent, x.emissionsParVoiture),
        dansEnveloppe: x.investissement <= p.enveloppeInvestissement,
        rentablePrudent: pru > 0
      };
    });
    return t;
  }

  // Corrigé complet (servi au seul professeur)
  function corrige(p) {
    var t = tableauPlans(p);
    var rentables = PLANS.filter(function (c) { return t[c].rentablePrudent; });
    var ecartMax = PLANS.reduce(function (a, c) { return t[c].ecart > t[a].ecart ? c : a; }, 'A');
    var meilleurFavorable = PLANS.reduce(function (a, c) { return t[c].resultatFavorable > t[a].resultatFavorable ? c : a; }, 'A');
    var meilleurEmissions = PLANS.reduce(function (a, c) { return t[c].emissionsParVoiture < t[a].emissionsParVoiture ? c : a; }, 'A');
    return {
      version: VERSION,
      diagnostic: diagnostic(p),
      plans: t,
      synthese: {
        rentablesScenarioPrudent: rentables,
        ecartLePlusEleve: ecartMax,
        meilleurResultatFavorable: meilleurFavorable,
        meilleuresEmissionsParVoiture: meilleurEmissions
      }
    };
  }

  // ---------- Lecture tolérante d'une saisie ----------
  // « 29 », « 29 M€ », « 29 000 000 », « +3,5 », « 3.5 », « −18 », « 6 000 € » → nombre (ou null)
  function lireNombre(texte) {
    if (typeof texte === 'number') return isFinite(texte) ? { valeur: texte, millions: false } : null;
    var s = String(texte == null ? '' : texte).trim();
    if (!s) return null;
    s = s.replace(/[−–—]/g, '-').replace(/[\s  ]/g, '');
    var millions = /M€|M$|millions?/i.test(s);
    s = s.replace(/M€|€|millions?|M|CO2e?|tonnes?|t|véhicules?|%/gi, '');
    if (/^[+-]?\d+(,\d{3})+$/.test(s)) s = s.replace(/,/g, ''); // séparateur de milliers à l'anglaise
    s = s.replace(',', '.');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
    return { valeur: Number(s), millions: millions };
  }

  // Convertit une saisie dans l'unité attendue : « M€ » (millions d'euros) ou « € »
  function versUnite(texte, unite) {
    var l = lireNombre(texte);
    if (l === null) return null;
    var v = l.valeur;
    var enMillions = l.millions;
    if (unite === 'M€') {
      // Un montant écrit en euros (29 000 000) est ramené en millions
      if (!enMillions && Math.abs(v) >= 100000) return v / MILLION;
      return v;
    }
    if (unite === '€') return enMillions ? v * MILLION : v;
    return v;
  }

  // ---------- Vérification du tableau de la fiche 02 ----------
  // saisie : { marge: {A,B,C}, chargesFixes: {...}, resultatFavorable, resultatPrudent, investissement }
  // Renvoie l'état de chaque case et, quand on la reconnaît, l'erreur typique (jamais la valeur juste).
  var LIGNES_CALCULS = [
    { cle: 'marge', unite: '€' },
    { cle: 'chargesFixes', unite: 'M€' },
    { cle: 'resultatFavorable', unite: 'M€' },
    { cle: 'resultatPrudent', unite: 'M€' },
    { cle: 'investissement', unite: 'M€' }
  ];
  var TOLERANCE = { '€': 0.5, 'M€': 0.05 };

  function proche(a, b, unite) { return Math.abs(a - b) <= TOLERANCE[unite] + 1e-9; }

  function erreurTypique(cle, v, attendu, p, planCle, unite) {
    var x = plan(p, planCle);
    var enUnite = function (euros) { return unite === 'M€' ? euros / MILLION : euros; };
    var attenduU = enUnite(attendu);
    if (attenduU !== 0 && proche(v, -attenduU, unite)) return 'signe';
    if (cle === 'marge') {
      if (proche(v * 1000, attenduU, unite)) return 'unite';
      return null;
    }
    if (cle === 'chargesFixes' && proche(v, enUnite(x.chargesFixesSupp), unite)) return 'charges_fixes_2026_oubliees';
    if (cle === 'resultatFavorable' || cle === 'resultatPrudent') {
      var sc = cle === 'resultatFavorable' ? 'favorable' : 'prudent';
      var q = ventesPlan(p, planCle, sc);
      var m = marge(x.prix, x.coutVariable);
      if (proche(v, enUnite(attendu - x.investissement), unite)) return 'investissement_soustrait';
      if (proche(v, enUnite(q * m - x.chargesFixesSupp), unite)) return 'charges_fixes_2026_oubliees';
      if (proche(v, enUnite(q * m), unite)) return 'charges_fixes_oubliees';
      if (proche(v, enUnite(q * x.prix - chargesFixesTotales(p, planCle)), unite)) return 'cout_variable_oublie';
      var autre = sc === 'favorable' ? 'prudent' : 'favorable';
      if (proche(v, enUnite(resultatPlan(p, planCle, autre)), unite)) return 'scenario_inverse';
    }
    return null;
  }

  function verifierCalculs(p, saisie) {
    var t = tableauPlans(p);
    var cases = {}; var justes = 0; var remplies = 0; var total = 0;
    LIGNES_CALCULS.forEach(function (ligne) {
      cases[ligne.cle] = {};
      PLANS.forEach(function (c) {
        total++;
        var brut = saisie && saisie[ligne.cle] ? saisie[ligne.cle][c] : null;
        var v = versUnite(brut, ligne.unite);
        var attenduEuros = t[c][ligne.cle];
        var attendu = ligne.unite === 'M€' ? attenduEuros / MILLION : attenduEuros;
        if (v === null) {
          cases[ligne.cle][c] = { statut: (brut == null || String(brut).trim() === '') ? 'vide' : 'illisible' };
          return;
        }
        remplies++;
        if (proche(v, attendu, ligne.unite)) {
          justes++;
          cases[ligne.cle][c] = { statut: 'juste' };
        } else {
          var e = erreurTypique(ligne.cle, v, attenduEuros, p, c, ligne.unite);
          cases[ligne.cle][c] = e ? { statut: 'a_revoir', erreur: e } : { statut: 'a_revoir' };
        }
      });
    });
    return { cases: cases, justes: justes, remplies: remplies, total: total };
  }

  // ---------- Formatage français ----------
  function espaces(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function nombreFr(n, decimales) {
    var signe = n < 0 ? '−' : '';
    var a = Math.abs(n);
    var d = decimales == null ? (Number.isInteger(a) ? 0 : 1) : decimales;
    var parties = a.toFixed(d).split('.');
    return signe + espaces(parties[0]) + (parties[1] && Number(parties[1]) !== 0 ? ',' + parties[1].replace(/0+$/, '') : '');
  }
  function euros(n) { return nombreFr(n, 0) + ' €'; }
  function millions(n, avecSigne) {
    var v = n / MILLION;
    var s = nombreFr(v);
    if (avecSigne && v > 0) s = '+' + s;
    return s + ' M€';
  }
  function pourcent(x, decimales) { return nombreFr(x * 100, decimales == null ? 1 : decimales) + ' %'; }
  function tonnes(n) { return nombreFr(n) + ' t'; }

  var API = {
    VERSION: VERSION,
    PLANS: PLANS,
    SCENARIOS: SCENARIOS,
    LIGNES_CALCULS: LIGNES_CALCULS,
    marge: marge,
    resultat: resultat,
    seuilRentabilite: seuilRentabilite,
    emissionsTonnes: emissionsTonnes,
    variation: variation,
    partDeMarche: partDeMarche,
    chargesFixesTotales: chargesFixesTotales,
    ventesPlan: ventesPlan,
    resultatPlan: resultatPlan,
    diagnostic: diagnostic,
    tableauPlans: tableauPlans,
    corrige: corrige,
    lireNombre: lireNombre,
    versUnite: versUnite,
    verifierCalculs: verifierCalculs,
    format: { nombre: nombreFr, euros: euros, millions: millions, pourcent: pourcent, tonnes: tonnes }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else racine.SV_METIER = API;
})(typeof window !== 'undefined' ? window : this);
