#!/usr/bin/env node
// Génère supabase/02-contenu.sql à partir de contenu/ : une version du scénario dans public.sv_scenarios.
// Idempotent : republier la même version la remplace. Les parties déjà créées gardent leur instantané.
// La table sv_scenarios est créée par supabase/01-sauver-voltea.sql (lot 3).
'use strict';

const fs = require('fs');
const path = require('path');

const RACINE = path.join(__dirname, '..');
const CONTENU = path.join(RACINE, 'contenu');
const SORTIE = path.join(RACINE, 'supabase', '02-contenu.sql');

const lire = (f) => JSON.parse(fs.readFileSync(path.join(CONTENU, f), 'utf8'));
// Littéral SQL sûr : chaîne « dollar-quoted » avec une balise absente du texte
function litteral(json) {
  const texte = JSON.stringify(json);
  let balise = 'sv';
  while (texte.includes(`$${balise}$`)) balise += 'x';
  return `$${balise}$${texte}$${balise}$::jsonb`;
}
const texteSql = (s) => `'${String(s).replace(/'/g, "''")}'`;

const identite = lire('identite.json');
const { documents } = lire('documents.json');
const { fiches } = lire('fiches.json');
const scenario = lire('scenario.json');
const corrige = lire('corrige.json');
const bareme = lire('bareme.json');
const version = identite.version;

const lignes = [
  '-- =====================================================================',
  '-- Sauver VOLTEA — contenu de l’activité (GÉNÉRÉ, ne pas modifier à la main)',
  '-- Source : docs/dossier-maitre.md → npm run contenu',
  `-- Généré le ${new Date().toISOString().slice(0, 10)}. À exécuter après 01-sauver-voltea.sql.`,
  '-- =====================================================================',
  'begin;',
  '',
  'insert into public.sv_scenarios(version, identite, documents, fiches, parametres, corrige, bareme)',
  `values (${texteSql(version)},`,
  `  ${litteral(identite)},`,
  `  ${litteral(documents)},`,
  `  ${litteral(fiches)},`,
  `  ${litteral(scenario)},`,
  `  ${litteral(corrige)},`,
  `  ${litteral(bareme)})`,
  'on conflict (version) do update set identite = excluded.identite, documents = excluded.documents, fiches = excluded.fiches,',
  '  parametres = excluded.parametres, corrige = excluded.corrige, bareme = excluded.bareme, publie_le = now();',
  '',
  'commit;',
  '',
  '-- Contrôle : la version publiée et le nombre de documents et de fiches',
  `select version, jsonb_array_length(documents) as documents, jsonb_array_length(fiches) as fiches from public.sv_scenarios where version = ${texteSql(version)};`,
];

fs.mkdirSync(path.dirname(SORTIE), { recursive: true });
fs.writeFileSync(SORTIE, lignes.join('\n') + '\n');
console.log(`SQL du contenu généré : ${path.relative(RACINE, SORTIE)} (version ${version}, ${documents.length} documents, ${fiches.length} fiches, ${(fs.statSync(SORTIE).size / 1024).toFixed(0)} Ko).`);
