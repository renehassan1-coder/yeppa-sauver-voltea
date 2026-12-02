// Sauver VOLTEA — page d'accueil (reprise de La République en débats)
// Connexions : professeur (compte YEPPA) et élève (code de comité G1-E2 + code individuel, sans nom).
// Tant que les fonctions sv_* ne sont pas installées dans Supabase (lot 3), la connexion aboutit
// sur un message d'attente au lieu d'une erreur : c'est le « mode démonstration » de l'accueil.
(function () {
  'use strict';

  var SB = window.SV_SB;

  // Fonction absente de la base (PostgREST : 404 / PGRST202) → activité pas encore installée
  function fonctionAbsente(err) {
    return !!err && (err.statut === 404 || /PGRST202|Could not find the function|introuvable|base locale absente/i.test(String(err.brut || '')));
  }

  // ---------- Afficher / masquer le mot de passe ----------
  document.querySelectorAll('.champ__oeil').forEach(function (bouton) {
    bouton.addEventListener('click', function () {
      var champ = document.getElementById(bouton.getAttribute('aria-controls'));
      var visible = champ.type === 'text';
      champ.type = visible ? 'password' : 'text';
      bouton.setAttribute('aria-pressed', String(!visible));
      bouton.setAttribute('aria-label', visible ? 'Afficher le mot de passe' : 'Masquer le mot de passe');
    });
  });

  // ---------- Formulaires ----------
  function verifier(form) {
    var ok = true;
    form.querySelectorAll('input[required]').forEach(function (input) {
      var invalide = !input.value.trim() || (input.type === 'email' && !input.checkValidity());
      input.setAttribute('aria-invalid', String(invalide));
      if (invalide) ok = false;
    });
    return ok;
  }

  function brancher(id, messageVide, envoyer) {
    var form = document.getElementById(id);
    if (!form) return;
    var message = form.querySelector('.carte__message');
    var bouton = form.querySelector('button[type="submit"]');
    function afficher(texte, erreur) {
      message.textContent = texte;
      message.classList.toggle('erreur', !!erreur);
    }
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      afficher('', false);
      if (!verifier(form)) {
        afficher(messageVide, true);
        var premier = form.querySelector('[aria-invalid="true"]');
        if (premier) premier.focus();
        return;
      }
      bouton.setAttribute('aria-busy', 'true');
      bouton.disabled = true;
      try {
        await envoyer(form, afficher);
      } catch (err) {
        afficher(err && err.message ? err.message : 'Une erreur est survenue.', true);
      } finally {
        bouton.removeAttribute('aria-busy');
        bouton.disabled = false;
      }
    });
    form.querySelectorAll('input').forEach(function (input) {
      input.addEventListener('input', function () { input.removeAttribute('aria-invalid'); });
    });
  }

  // Professeur : compte YEPPA, puis vérification de l'accès à l'activité
  brancher('form-prof', 'Saisissez votre adresse e-mail et votre mot de passe.', async function (form, afficher) {
    var email = form.querySelector('#prof-id').value.trim();
    var mdp = form.querySelector('#prof-mdp').value;
    if (SB.session()) await SB.deconnexion();
    await SB.connexionProfesseur(email, mdp);
    var moi;
    try {
      moi = await SB.rpc('sv_prof_moi');
    } catch (err) {
      if (fonctionAbsente(err)) {
        afficher('Votre compte YEPPA est reconnu. La console professeur de Sauver VOLTEA est en cours d’installation : elle ouvrira prochainement.', false);
        return;
      }
      throw err;
    }
    if (!moi || !moi.acces) {
      await SB.deconnexion();
      afficher('Votre compte n’a pas encore accès à Sauver VOLTEA. Demandez l’ouverture de l’activité à l’administrateur YEPPA.', true);
      return;
    }
    afficher('Connexion réussie…', false);
    location.href = '/prof/';
  });

  var lienOubli = document.getElementById('mdp-oublie');
  if (lienOubli) lienOubli.addEventListener('click', async function (e) {
    e.preventDefault();
    var form = document.getElementById('form-prof');
    var champ = form.querySelector('#prof-id');
    var message = form.querySelector('.carte__message');
    message.classList.remove('erreur');
    if (!champ.value.trim() || !champ.checkValidity()) {
      champ.setAttribute('aria-invalid', 'true');
      champ.focus();
      message.classList.add('erreur');
      message.textContent = 'Saisissez d’abord votre adresse e-mail, puis cliquez à nouveau sur « Mot de passe oublié ? ».';
      return;
    }
    try {
      await SB.motDePasseOublie(champ.value.trim());
      message.textContent = 'Si cette adresse correspond à un compte, un e-mail pour choisir un nouveau mot de passe vient d’être envoyé.';
    } catch (err) {
      message.classList.add('erreur');
      message.textContent = err.message;
    }
  });

  // Code de comité : « g1 e2 », « G1E2 », « g1-e2 » → « G1-E2 » (groupes 1 à 8, experts 1 à 4)
  function normaliserCode(texte) {
    var m = String(texte || '').toUpperCase().replace(/[\s_.]/g, '').match(/^G([1-8])-?E([1-4])$/);
    return m ? 'G' + m[1] + '-E' + m[2] : null;
  }

  // Élève : session anonyme, puis connexion par code de comité + code individuel
  brancher('form-eleve', 'Saisis ton identifiant et ton code individuel.', async function (form, afficher) {
    var champCode = form.querySelector('#eleve-id');
    var code = normaliserCode(champCode.value);
    var codeIndividuel = form.querySelector('#eleve-mdp').value.trim();
    if (!code || codeIndividuel.length < 8) {
      champCode.setAttribute('aria-invalid', 'true');
      afficher('Identifiant ou code incorrect. Ton identifiant ressemble à G1-E2 (groupe 1, expert 2).', true);
      return;
    }
    champCode.value = code;
    // Une session professeur ouverte sur ce poste est fermée : l'élève a besoin d'une session anonyme.
    if (SB.session() && !SB.estAnonyme()) await SB.deconnexion();
    var resultat;
    try {
      if (!SB.session()) await SB.connexionAnonyme();
      try {
        resultat = await SB.rpc('sv_eleve_connexion', { p_code: code, p_access_code: codeIndividuel });
      } catch (err) {
        if (err.statut !== 401) throw err;
        // Session expirée : on en ouvre une nouvelle et on réessaie une fois
        await SB.deconnexion();
        await SB.connexionAnonyme();
        resultat = await SB.rpc('sv_eleve_connexion', { p_code: code, p_access_code: codeIndividuel });
      }
    } catch (err) {
      if (fonctionAbsente(err)) {
        afficher('La console élève de Sauver VOLTEA ouvrira prochainement. Garde bien ton identifiant et ton code.', false);
        return;
      }
      throw err;
    }
    if (!Array.isArray(resultat) || resultat.length === 0) {
      afficher('Identifiant ou code incorrect.', true);
      return;
    }
    afficher('Connexion réussie…', false);
    location.href = '/eleve/';
  });

  // ---------- Fiches des trois plans (texte du document 5) ----------
  var PLANS = {
    A: ['Reconquérir le marché', 'Baisser les prix, standardiser certains équipements, négocier avec les fournisseurs et augmenter la publicité.', 'Miser sur le volume : vendre davantage en devenant plus accessible.'],
    B: ['Gagner en productivité', 'Automatiser une partie de l’usine, réorganiser le travail et réduire les coûts de fabrication.', 'Miser sur les coûts : gagner plus sur chaque voiture vendue.'],
    C: ['Miser sur l’innovation', 'Améliorer les batteries, réduire les émissions de fabrication et commercialiser un véhicule plus performant, vendu plus cher.', 'Miser sur la valeur : un véhicule meilleur, vendu plus cher.']
  };

  var fiche = document.getElementById('fiche');
  function ouvrir(etiquette, titre, texte) {
    fiche.querySelector('.fiche__etiquette').textContent = etiquette;
    fiche.querySelector('.fiche__titre').textContent = titre;
    fiche.querySelector('.fiche__texte').textContent = texte;
    if (typeof fiche.showModal === 'function') fiche.showModal();
    else fiche.setAttribute('open', '');
  }
  document.querySelectorAll('.plan').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = PLANS[b.dataset.plan];
      ouvrir('Plan ' + b.dataset.plan, p[0], p[1] + '\n\n' + p[2] + '\nÀ vous de calculer s’il permet de sauver VOLTEA dès 2027.');
    });
  });
  fiche.addEventListener('click', function (e) { if (e.target === fiche) fiche.close(); });

  // Fonctions exposées pour les tests
  window.SV_ACCUEIL = { normaliserCode: normaliserCode, fonctionAbsente: fonctionAbsente };
})();
