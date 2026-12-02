// Sauver VOLTEA — configuration de connexion à Supabase (même projet que les autres activités YEPPA).
// Clés publiques (publishable) : elles peuvent figurer dans le code. Aucune clé secrète ici.
(function () {
  'use strict';
  var PRODUCTION = {
    environnement: 'production',
    url: 'https://urkykubcvznpfmfftsgg.supabase.co',
    cle: 'sb_publishable_fPmeMUHaWHdl1HAM1bXQrA_Ar6PveMe'
  };
  var TEST = {
    environnement: 'test',
    url: 'https://xfnynrsckobhtaygvqmh.supabase.co',
    cle: 'sb_publishable_1Qpky0FEcpKlxUNuLlbBWw_7jmU9mcG'
  };
  var hote = location.hostname;
  var config;
  // Production : sauvervoltea.yeppa.fr (adresse officielle). Toute autre adresse (dont *.vercel.app) : base de test.
  var HOTES_PRODUCTION = ['sauvervoltea.yeppa.fr'];
  if (HOTES_PRODUCTION.indexOf(hote) !== -1) {
    config = PRODUCTION;
  } else if (hote === 'localhost' || hote === '127.0.0.1') {
    // Développement local : scripts/dev-server.js simule Supabase sur /sb avec un PostgreSQL local.
    config = { environnement: 'local', url: location.origin + '/sb', cle: 'local' };
  } else {
    config = TEST;
  }
  config.pageCompte = 'https://yeppa.tech/compte/';
  window.SV_CONFIG = Object.freeze(config);
})();
