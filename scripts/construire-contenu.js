#!/usr/bin/env node
// Construit les données de l'activité à partir du dossier maître (docs/dossier-maitre.md).
// Sortie (contenu/) : identite.json, documents.json, fiches.json, scenario.json, corrige.json, bareme.json.
// Aucune dépendance : modules natifs de Node uniquement. Reprend la démarche de La République en débats.
'use strict';

const fs = require('fs');
const path = require('path');

const RACINE = path.join(__dirname, '..');
const SOURCE = path.join(RACINE, 'docs', 'dossier-maitre.md');
const SORTIE = path.join(RACINE, 'contenu');

// ---------- Outils texte ----------
const typo = (s) => String(s).replace(/'/g, '’').replace(/\s+/g, ' ').trim();
const sansGras = (s) => typo(String(s).replace(/\*\*/g, ''));
function erreur(message) { throw new Error(message); }

// Valeur chiffrée écrite à la française → { valeur, unite }
// « 1 400 000 » → 1400000 ; « 132 M€ » → 132 (M€) ; « −12 M€ » ; « +3,5 M€ » ; « 5,8 t » ; « 14,3 % ».
function lireValeur(texte) {
  const s = String(texte).replace(/[−–]/g, '-').replace(/[\s  ]/g, '');
  const m = s.match(/^([+-]?\d+(?:,\d+)?)(M€|€|t|%)?$/);
  if (!m) erreur(`Valeur illisible : « ${texte} »`);
  return { valeur: Number(m[1].replace(',', '.')), unite: m[2] || '' };
}
// Conversion vers les unités internes du moteur : euros entiers, kg de CO₂e entiers
function enUniteInterne(texte) {
  const { valeur, unite } = lireValeur(texte);
  if (unite === 'M€') return Math.round(valeur * 1e6);
  if (unite === 't') return Math.round(valeur * 1000);
  if (unite === '%') return valeur / 100;
  return valeur;
}

// ---------- Découpage en arbre de sections ----------
function arbre(lignes) {
  const racine = { titre: '', niveau: 0, lignes: [], enfants: [] };
  const pile = [racine];
  let commentaire = false;
  for (const ligne of lignes) {
    if (commentaire) { if (ligne.includes('-->')) commentaire = false; continue; }
    if (ligne.trim().startsWith('<!--')) { if (!ligne.includes('-->')) commentaire = true; continue; }
    const m = ligne.match(/^(#{1,4}) (.*)$/);
    if (m) {
      const noeud = { titre: m[2].trim(), niveau: m[1].length, lignes: [], enfants: [] };
      while (pile[pile.length - 1].niveau >= noeud.niveau) pile.pop();
      pile[pile.length - 1].enfants.push(noeud);
      pile.push(noeud);
    } else {
      pile[pile.length - 1].lignes.push(ligne);
    }
  }
  return racine;
}
function enfant(noeud, debut) {
  const n = noeud.enfants.find((e) => e.titre.startsWith(debut));
  if (!n) erreur(`Section introuvable : « ${debut} » dans « ${noeud.titre} »`);
  return n;
}
function metas(lignes) {
  const o = {};
  for (const l of lignes) {
    const m = l.match(/^@([a-zA-Z]+):\s*(.*)$/);
    if (m) o[m[1]] = typo(m[2]);
  }
  return o;
}

// ---------- Tableaux Markdown ----------
function cellules(ligne) { return ligne.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => typo(c)); }
// Renvoie les tableaux d'une liste de lignes : [{ entetes, lignes }]
function tableaux(lignes) {
  const res = [];
  let courant = null;
  for (const l of lignes) {
    if (/^\s*\|/.test(l)) {
      if (!courant) { courant = { entetes: cellules(l), lignes: [] }; res.push(courant); continue; }
      if (/^\s*\|\s*-{3}/.test(l)) continue;
      courant.lignes.push(cellules(l));
    } else {
      courant = null;
    }
  }
  return res;
}
function tableauCleValeur(t) {
  const o = {};
  for (const [cle, valeur] of t.lignes) o[cle] = valeur;
  return o;
}
function tableauObjets(t) {
  return t.lignes.map((l) => Object.fromEntries(t.entetes.map((e, i) => [e, l[i]])));
}

// ---------- Blocs de texte (documents, consignes, corrigé) ----------
function blocs(lignes) {
  const res = [];
  let tableau = null;
  const dernier = () => res[res.length - 1];
  for (const brut of lignes) {
    const l = brut.trim();
    if (!l || /^@[a-zA-Z]+:/.test(l)) { if (!l) tableau = null; continue; }
    if (l.startsWith('|')) {
      if (!tableau) { tableau = { type: 'tableau', entetes: cellules(l), lignes: [] }; res.push(tableau); continue; }
      if (/^\|\s*-{3}/.test(l)) continue;
      tableau.lignes.push(cellules(l));
      continue;
    }
    tableau = null;
    let m;
    if ((m = l.match(/^!(formule|important|consigne|note)\s+(.*)$/))) res.push({ type: 'encadre', genre: m[1], texte: typo(m[2]) });
    else if ((m = l.match(/^>\s*(.*)$/))) res.push({ type: 'citation', texte: typo(m[1]) });
    else if ((m = l.match(/^-\s+(.*)$/))) {
      if (dernier() && dernier().type === 'liste') dernier().items.push(typo(m[1]));
      else res.push({ type: 'liste', items: [typo(m[1])] });
    } else if ((m = l.match(/^\d+\.\s+(.*)$/))) {
      if (dernier() && dernier().type === 'consignes') dernier().items.push(typo(m[1]));
      else res.push({ type: 'consignes', items: [typo(m[1])] });
    } else res.push({ type: 'paragraphe', texte: typo(l) });
  }
  return res;
}
// Section et ses intertitres (####) → blocs à plat, intertitres compris
function blocsAvecIntertitres(noeud) {
  const res = blocs(noeud.lignes);
  for (const e of noeud.enfants) {
    res.push({ type: 'intertitre', texte: typo(e.titre) });
    res.push(...blocs(e.lignes));
  }
  return res;
}

// ---------- Lecture du dossier ----------
const texte = fs.readFileSync(SOURCE, 'utf8');
const doc = arbre(texte.split(/\r?\n/));
const titreDossier = doc.enfants[0];
if (!titreDossier || !titreDossier.titre.startsWith('Sauver VOLTEA')) erreur('Le dossier doit commencer par « # Sauver VOLTEA ».');
const partie = (debut) => enfant(titreDossier, debut);

// Partie 0 — Identité
const identiteBrute = tableauCleValeur(tableaux(partie('Partie 0').lignes)[0]);

// Partie I — Mode d'emploi
const p1 = partie('Partie I');
const contexte = blocs(enfant(p1, 'Contexte').lignes);
const nExpertises = enfant(p1, 'Expertises');
const expertises = tableauObjets(tableaux(nExpertises.lignes)[0]).map((x) => ({
  expert: Number(x.expert), expertise: x.expertise, document: Number(x.document), courte: x['courte'],
}));
const noteExpertises = blocs(nExpertises.lignes).filter((b) => b.type !== 'tableau');
const nSeance = enfant(p1, 'Séance');
const phases = tableauObjets(tableaux(nSeance.lignes)[0]).map((x) => ({
  cle: x.phase, debut: Number(x['début']), fin: Number(x.fin), duree: Number(x.fin) - Number(x['début']), etape: x['étape'], production: x.production,
}));
const aRendre = blocs(nSeance.lignes).filter((b) => b.type === 'encadre');
const nSoutenance = enfant(p1, 'Soutenance');
const soutenance = {
  tranches: tableauObjets(tableaux(nSoutenance.lignes)[0]).map((x) => ({ minute: Number(x.minute), responsable: x.responsable, intervention: x.intervention })),
  consigne: blocs(nSoutenance.lignes).filter((b) => b.type === 'paragraphe'),
};

// Partie II — Documents
const documents = partie('Partie II').enfants.map((n) => {
  const m = n.titre.match(/^Document (\d) — (.+)$/);
  if (!m) erreur(`Titre de document invalide : « ${n.titre} »`);
  const meta = metas(n.lignes);
  return {
    numero: Number(m[1]),
    titre: typo(m[2]),
    expert: meta.expert === 'tous' ? null : Number(meta.expert),
    service: meta.service || '',
    chapeau: meta.chapeau || '',
    blocs: blocsAvecIntertitres(n),
  };
});

// Partie III — Fiches
function champ(ligne) {
  const m = ligne.match(/^-\s+`([a-zA-Z0-9]+)`\s+\[([a-z]+)(?:\(([^)]*)\))?\]\s+(.+)$/);
  if (!m) return null;
  const c = { cle: m[1], type: m[2], libelle: typo(m[4]) };
  if (m[3]) c.options = m[3].split('|').map((o) => o.trim());
  const e = c.libelle.match(/^(.*) — expert (\d)$/);
  if (e) { c.libelle = typo(e[1]); c.expert = Number(e[2]); }
  return c;
}
const fiches = partie('Partie III').enfants.map((n) => {
  const m = n.titre.match(/^Fiche ([a-z]+) — (.+)$/);
  if (!m) erreur(`Titre de fiche invalide : « ${n.titre} »`);
  const meta = metas(n.lignes);
  const sections = n.enfants.map((s) => {
    const ms = metas(s.lignes);
    const champs = s.lignes.map(champ).filter(Boolean);
    const tabs = tableaux(s.lignes);
    for (const c of champs) {
      if (c.type === 'tableau') {
        if (!tabs[0]) erreur(`Fiche ${m[1]} : le champ tableau « ${c.cle} » attend un tableau de lignes.`);
        c.lignes = tableauObjets(tabs[0]).map((x) => ({ cle: x['clé'], libelle: x.indicateur, unite: x['unité'] }));
        c.colonnes = ['A', 'B', 'C'];
      }
      if (c.type === 'choix' && tabs[0] && tabs[0].entetes[0] === 'clé') {
        const libelles = tableauCleValeur(tabs[0]);
        if (c.options.every((o) => libelles[o])) c.libellesOptions = libelles;
      }
    }
    return { titre: typo(s.titre), aide: ms.aide || '', champs };
  });
  return { cle: m[1], titre: typo(m[2]), portee: meta.portee, phase: meta.phase, intro: meta.intro || '', rappel: meta.rappel || '', sections };
});

// Partie IV — Paramètres
const p4 = partie('Partie IV');
const nomsPlans = tableauObjets(tableaux(enfant(p4, 'Plans').lignes)[0]);
const generaux = tableauObjets(tableaux(enfant(p4, 'Paramètres généraux').lignes)[0]);
const parPlan = tableauObjets(tableaux(enfant(p4, 'Paramètres des plans').lignes)[0]);
const parametres = {};
const libellesParametres = {};
for (const x of generaux) { parametres[x['clé']] = enUniteInterne(x.valeur); libellesParametres[x['clé']] = x['libellé']; }
parametres.plans = {};
for (const np of nomsPlans) parametres.plans[np.plan] = { nom: np.nom, description: np.description };
for (const x of parPlan) {
  libellesParametres['plans.' + x['clé']] = x['libellé'];
  for (const p of ['A', 'B', 'C']) parametres.plans[p][x['clé']] = enUniteInterne(x[p]);
}

// Partie V — Annexe professeur : textes + valeurs de contrôle (recalculées par verifier-contenu.js)
const LIBELLES_CONTROLE_PLANS = {
  'Marge unitaire': 'marge',
  'Charges fixes totales': 'chargesFixes',
  'Résultat favorable': 'resultatFavorable',
  'Résultat prudent': 'resultatPrudent',
  'Écart favorable − prudent': 'ecart',
  'Investissement initial': 'investissement',
  'Seuil de rentabilité (véhicules)': 'seuil',
  'Emploi en 2027': 'emploi',
  'Émissions annuelles : scénario favorable': 'emissionsFavorable',
  'Émissions annuelles : scénario prudent': 'emissionsPrudent',
};
const controles = { diagnostic: {}, plans: { A: {}, B: {}, C: {} } };
const sectionsCorrige = partie('Partie V').enfants.map((n) => {
  for (const t of tableaux(n.lignes)) {
    if (t.entetes[0] === 'contrôle') {
      for (const [cle, valeur] of t.lignes) controles.diagnostic[cle] = lireValeur(valeur);
    } else if (t.entetes[1] === 'Plan A') {
      for (const l of t.lignes) {
        const cle = LIBELLES_CONTROLE_PLANS[l[0]];
        if (!cle) erreur(`Corrigé : ligne inconnue « ${l[0]} » (à ajouter dans LIBELLES_CONTROLE_PLANS)`);
        ['A', 'B', 'C'].forEach((p, i) => { controles.plans[p][cle] = lireValeur(l[i + 1]); });
      }
    }
  }
  // Les tableaux « contrôle » servent à la vérification ; ils ne sont pas affichés
  const b = blocs(n.lignes).filter((x) => !(x.type === 'tableau' && x.entetes[0] === 'contrôle'));
  return { titre: typo(n.titre), blocs: b };
});

// Partie VI — Barème
const nBareme = partie('Partie VI');
const bareme = {
  criteres: tableauObjets(tableaux(nBareme.lignes)[0]).map((x) => ({ cle: x['clé'], critere: x['critère'], points: Number(x.points) })),
  organisation: blocs(nBareme.lignes).filter((b) => b.type === 'paragraphe'),
};
bareme.total = bareme.criteres.reduce((s, c) => s + c.points, 0);

// ---------- Écriture ----------
const identite = {
  nom: identiteBrute.nom,
  signature: identiteBrute.signature,
  sousTitre: identiteBrute.sousTitre,
  accroche: identiteBrute.accroche,
  mission: identiteBrute.mission,
  public: identiteBrute.public,
  organisation: identiteBrute.organisation,
  format: identiteBrute.format,
  avertissement: identiteBrute.avertissement,
  version: identiteBrute.version,
  fictif: true,
  contexte, expertises, noteExpertises, phases, aRendre, soutenance,
};
const scenario = { version: identiteBrute.version, unites: { argent: 'euro', emissions: 'kg CO2e' }, parametres, libelles: libellesParametres };
const corrige = { version: identiteBrute.version, controles, sections: sectionsCorrige };

fs.mkdirSync(SORTIE, { recursive: true });
const ecrire = (nom, objet) => fs.writeFileSync(path.join(SORTIE, nom), JSON.stringify(objet, null, 2) + '\n');
ecrire('identite.json', identite);
ecrire('documents.json', { version: identiteBrute.version, documents });
ecrire('fiches.json', { version: identiteBrute.version, fiches });
ecrire('scenario.json', scenario);
ecrire('corrige.json', corrige);
ecrire('bareme.json', bareme);

console.log(`Contenu construit : ${documents.length} documents, ${fiches.length} fiches, ${phases.length} phases, `
  + `${Object.keys(parametres).length - 1} paramètres généraux, 3 plans, barème sur ${bareme.total}.`);
