// Sauver VOLTEA — petit client Supabase sans dépendance (Auth anonyme + RPC).
// Expose window.SV_SB : connexionAnonyme(), connexionProfesseur(email, mdp), motDePasseOublie(email),
// rpc(nom, args), deconnexion(), session(), estAnonyme().
(function () {
  'use strict';
  var CFG = window.SV_CONFIG;
  var CLE_STOCKAGE = 'sv_session_' + CFG.environnement + '_v1';
  var session = null;

  function lire() {
    try { return JSON.parse(sessionStorage.getItem(CLE_STOCKAGE) || 'null'); } catch (e) { return null; }
  }
  function ecrire(s) {
    session = s;
    try {
      if (s) sessionStorage.setItem(CLE_STOCKAGE, JSON.stringify(s));
      else sessionStorage.removeItem(CLE_STOCKAGE);
    } catch (e) { /* stockage indisponible : la session reste en mémoire */ }
  }
  session = lire();

  // Message lisible à partir d'une erreur Supabase / PostgreSQL
  var MESSAGES = {
    identifiants_invalides: 'Identifiant ou code incorrect.',
    trop_de_tentatives: 'Trop de tentatives. Patiente quelques minutes avant de réessayer.',
    session_eleve_requise: 'Ta session a expiré. Reconnecte-toi.',
    fiche_verrouillee: 'Cette fiche a été validée par ton professeur : elle ne peut plus être modifiée.',
    fiche_trop_longue: 'Ta fiche est trop longue. Raccourcis tes phrases.',
    conflit: 'Un membre de ton groupe vient de modifier ce champ.',
    phase_fermee: 'Cette étape n’est pas encore ouverte par ton professeur.',
    format_invalide: 'Données invalides.',
    acces_refuse: 'Accès refusé.',
    session_prof_requise: 'Votre session a expiré. Reconnectez-vous.',
    'Invalid login credentials': 'Adresse ou mot de passe incorrect.',
    'Email not confirmed': 'Adresse pas encore confirmée : utilisez le lien reçu par e-mail.',
    titre_invalide: 'Le titre doit faire entre 1 et 80 caractères.',
    classe_invalide: 'Le nom de la classe est trop long (60 caractères au plus).',
    groupe_invalide: 'Groupe invalide.',
    expertise_invalide: 'Expertise invalide : de 1 à 4.',
    code_individuel_invalide: 'Chaque code individuel doit faire entre 8 et 32 caractères.',
    note_hors_bareme: 'Une note dépasse le barème.',
    critere_inconnu: 'Critère de notation inconnu.',
    demo_trop_eleves: 'Version démo : 4 élèves au maximum par partie.',
    demo_trop_groupes: 'Version démo : un seul groupe par partie.'
  };

  function messageErreur(texte) {
    var t = String(texte || '');
    for (var cle in MESSAGES) if (t.indexOf(cle) !== -1) return MESSAGES[cle];
    if (/Failed to fetch|NetworkError|Load failed/i.test(t)) return 'Connexion impossible. Vérifie ta connexion internet.';
    return 'Une erreur est survenue. Réessaie dans un instant.';
  }

  function ErreurSV(brut, statut) {
    this.name = 'ErreurSV';
    this.brut = brut;
    this.statut = statut || 0;
    this.message = messageErreur(brut);
  }
  ErreurSV.prototype = Object.create(Error.prototype);

  async function requete(chemin, options) {
    var reponse;
    try {
      reponse = await fetch(CFG.url + chemin, options);
    } catch (e) {
      throw new ErreurSV(e && e.message, 0);
    }
    var texte = await reponse.text();
    var donnees = null;
    try { donnees = texte ? JSON.parse(texte) : null; } catch (e) { donnees = texte; }
    if (!reponse.ok) {
      var brut = donnees && (donnees.message || donnees.msg || donnees.error_description || donnees.error) || texte;
      var erreur = new ErreurSV(brut, reponse.status);
      // Refus des fonctions communes YEPPA (forfaits…) : message déjà rédigé en français, code dans « hint »
      if (donnees && donnees.code === 'P0001' && donnees.hint && donnees.message) { erreur.message = donnees.message; erreur.code = donnees.hint; }
      throw erreur;
    }
    return donnees;
  }

  function entetes(jeton) {
    return {
      'Content-Type': 'application/json',
      apikey: CFG.cle,
      Authorization: 'Bearer ' + (jeton || CFG.cle)
    };
  }

  function enregistrer(d) {
    ecrire({
      access_token: d.access_token,
      refresh_token: d.refresh_token,
      expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600)
    });
  }

  async function connexionAnonyme() {
    var d = await requete('/auth/v1/signup', { method: 'POST', headers: entetes(), body: JSON.stringify({ data: {} }) });
    enregistrer(d);
    return session;
  }

  // Professeur : connexion par adresse et mot de passe (compte YEPPA)
  async function connexionProfesseur(email, motDePasse) {
    var d = await requete('/auth/v1/token?grant_type=password', {
      method: 'POST', headers: entetes(), body: JSON.stringify({ email: email, password: motDePasse })
    });
    enregistrer(d);
    return session;
  }
  // E-mail de choix d'un nouveau mot de passe (page compte YEPPA commune aux activités)
  async function motDePasseOublie(email) {
    await requete('/auth/v1/recover?redirect_to=' + encodeURIComponent(CFG.pageCompte || 'https://yeppa.tech/compte/'), {
      method: 'POST', headers: entetes(), body: JSON.stringify({ email: email })
    });
  }
  // Session anonyme (élève) ou non (professeur), lue dans le jeton sans le vérifier :
  // ne sert qu'à l'aiguillage de l'interface, le serveur contrôle tout.
  function estAnonyme() {
    if (!session || !session.access_token) return false;
    try {
      var partie = session.access_token.split('.')[1];
      var b = partie.replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      var claims = JSON.parse(atob(b));
      return !!claims.is_anonymous;
    } catch (e) { return false; }
  }

  async function rafraichir() {
    if (!session || !session.refresh_token) throw new ErreurSV('session_eleve_requise', 401);
    try {
      var d = await requete('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST', headers: entetes(), body: JSON.stringify({ refresh_token: session.refresh_token })
      });
      enregistrer(d);
    } catch (e) {
      ecrire(null);
      throw new ErreurSV('session_eleve_requise', 401);
    }
  }

  async function jetonValide() {
    if (!session) throw new ErreurSV('session_eleve_requise', 401);
    if (session.expires_at && session.expires_at - 60 < Date.now() / 1000) await rafraichir();
    return session.access_token;
  }

  async function rpc(nom, args) {
    var jeton = await jetonValide();
    var options = function (j) { return { method: 'POST', headers: entetes(j), body: JSON.stringify(args || {}) }; };
    try {
      return await requete('/rest/v1/rpc/' + nom, options(jeton));
    } catch (e) {
      if (e.statut === 401) {
        await rafraichir();
        return requete('/rest/v1/rpc/' + nom, options(session.access_token));
      }
      throw e;
    }
  }

  async function deconnexion() {
    var s = session;
    ecrire(null);
    if (s && s.access_token) {
      try { await fetch(CFG.url + '/auth/v1/logout', { method: 'POST', headers: entetes(s.access_token) }); } catch (e) { /* sans importance */ }
    }
  }

  window.SV_SB = {
    connexionAnonyme: connexionAnonyme,
    connexionProfesseur: connexionProfesseur,
    motDePasseOublie: motDePasseOublie,
    estAnonyme: estAnonyme,
    rpc: rpc,
    deconnexion: deconnexion,
    session: function () { return session; },
    messageErreur: messageErreur
  };
})();
