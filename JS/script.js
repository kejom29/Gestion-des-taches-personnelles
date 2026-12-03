
const form = document.getElementById('task-form');
const champId = document.getElementById('task-id');
const champTitre = document.getElementById('titre');
const champDescription = document.getElementById('description');
const champPriorite = document.getElementById('priorite');
const champDateLimite = document.getElementById('date_limite');
const boutonValider = document.getElementById('btn-valider');
const boutonAnnuler = document.getElementById('btn-annuler');
const recherche = document.getElementById('recherche');
const filtreStatut = document.getElementById('filtre-statut');
const filtrePriorite = document.getElementById('filtre-priorite');
const liste = document.getElementById('liste-taches');
const aucuneTache = document.getElementById('aucune-tache');
const messageErreur = document.getElementById('message-erreur');
const messageSucces = document.getElementById('message-succes');
const statTotal = document.getElementById('stat-total');
const statEnAttente = document.getElementById('stat-en-attente');
const statTerminees = document.getElementById('stat-terminees');


const URL_AFFICHER = 'php/afficher.php';
const URL_AJOUTER = 'php/ajouter.php';
const URL_MODIFIER = 'php/modifier.php';
const URL_SUPPRIMER = 'php/supprimer.php';

const LIBELLE_PRIORITE = { basse: 'Basse', moyenne: 'Moyenne', haute: 'Haute' };
const LIBELLE_STATUT = { en_attente: 'En attente', terminee: 'Terminée' };

let taches = []; 


function afficherMessage(texte, erreur) {
  messageErreur.classList.add('cache');
  messageSucces.classList.add('cache');
  const zone = erreur ? messageErreur : messageSucces;
  zone.textContent = texte;
  zone.classList.remove('cache');
}


async function appeler(url, donnees) {
  boutonValider.disabled = true; 
  try {
    const options = { method: 'GET' };
    if (donnees) {
      options.method = 'POST';
      options.headers = { 'Content-Type': 'application/json' };
      options.body = JSON.stringify(donnees);
    }
    const reponse = await fetch(url, options);
    const resultat = await reponse.json();
    if (!reponse.ok) {
      throw new Error(resultat.message || 'Erreur du serveur');
    }
    return resultat;
  } catch (e) {
    afficherMessage(e.message || 'Erreur reseau', true);
    return null;
  } finally {
    boutonValider.disabled = false;
  }
}


async function chargerTaches() {
  const resultat = await appeler(URL_AFFICHER);
  if (Array.isArray(resultat)) {
    taches = resultat;
  } else if (resultat && Array.isArray(resultat.taches)) {
    taches = resultat.taches;
  }
  afficher();
}


function afficher() {
  const texte = recherche.value.toLowerCase();
  liste.textContent = '';

  const visibles = taches.filter(function (t) {
    const bonTexte = ((t.titre || '') + ' ' + (t.description || '')).toLowerCase().includes(texte);
    const bonStatut = filtreStatut.value === 'tous' || t.statut === filtreStatut.value;
    const bonnePriorite = filtrePriorite.value === 'toutes' || t.priorite === filtrePriorite.value;
    return bonTexte && bonStatut && bonnePriorite;
  });

  if (visibles.length === 0) {
    aucuneTache.classList.remove('cache');
  } else {
    aucuneTache.classList.add('cache');
  }
  visibles.forEach(function (t) {
    liste.appendChild(creerLigne(t));
  });

  const terminees = taches.filter(function (t) { return t.statut === 'terminee'; }).length;
  statTotal.textContent = taches.length;
  statTerminees.textContent = terminees;
  statEnAttente.textContent = taches.length - terminees;
}


function creer(balise, classe, texte) {
  const e = document.createElement(balise);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte; 
  return e;
}


function creerLigne(t) {
  const ligne = creer('div', 'tache prio-' + t.priorite);
  ligne.dataset.id = t.id;
  ligne.dataset.statut = t.statut;
  ligne.dataset.priorite = t.priorite;

  const gauche = creer('div', 'tache-gauche');

  const caseFaite = creer('input', 'tache-faite');
  caseFaite.type = 'checkbox';
  caseFaite.checked = t.statut === 'terminee';
  caseFaite.setAttribute('aria-label', 'Terminée');
  caseFaite.addEventListener('change', function () { changerStatut(t); });

  const contenu = document.createElement('div');
  const ligneTitre = creer('div', 'tache-titre-ligne');
  ligneTitre.appendChild(creer('span', 'tache-titre', t.titre));
  ligneTitre.appendChild(creer('span', 'etiquette prio-' + t.priorite, LIBELLE_PRIORITE[t.priorite] || t.priorite));
  ligneTitre.appendChild(creer('span', 'tache-statut', LIBELLE_STATUT[t.statut] || t.statut));

  const dates = creer('div', 'tache-dates');
  dates.appendChild(creer('span', '', 'Création : ' + (t.date_creation || '-')));
  dates.appendChild(creer('span', '', 'Limite : ' + (t.date_limite || '-')));

  contenu.appendChild(ligneTitre);
  contenu.appendChild(creer('p', 'tache-desc', t.description || ''));
  contenu.appendChild(dates);

  gauche.appendChild(caseFaite);
  gauche.appendChild(contenu);

  const boutons = creer('div', 'tache-boutons');
  const btnModifier = creer('button', 'bouton bouton-petit bouton-editer', 'Modifier');
  btnModifier.type = 'button';
  btnModifier.addEventListener('click', function () { remplirFormulaire(t); });
  const btnSupprimer = creer('button', 'bouton bouton-petit bouton-supprimer', 'Supprimer');
  btnSupprimer.type = 'button';
  btnSupprimer.addEventListener('click', function () { supprimer(t); });
  boutons.appendChild(btnModifier);
  boutons.appendChild(btnSupprimer);

  ligne.appendChild(gauche);
  ligne.appendChild(boutons);
  return ligne;
}


function reinitialiserFormulaire() {
  form.reset();
  champId.value = '';
  boutonValider.textContent = 'Valider';
  boutonAnnuler.classList.add('cache');
}

async function ajouterOuModifier(event) {
  event.preventDefault();
  if (champTitre.value.trim() === '') {
    afficherMessage('Le titre est obligatoire.', true);
    return;
  }
  const donnees = {
    titre: champTitre.value.trim(),
    description: champDescription.value.trim(),
    priorite: champPriorite.value,
    date_limite: champDateLimite.value || null
  };

  const modification = champId.value !== '';
  let resultat;
  if (modification) {
    donnees.id = champId.value;
    const ancienne = taches.find(function (t) { return String(t.id) === champId.value; });
    donnees.statut = ancienne ? ancienne.statut : 'en_attente';
    resultat = await appeler(URL_MODIFIER, donnees);
  } else {
    donnees.statut = 'en_attente';
    resultat = await appeler(URL_AJOUTER, donnees);
  }

  if (resultat) {
    afficherMessage(modification ? 'Tâche modifiée.' : 'Tâche ajoutée.', false);
    reinitialiserFormulaire();
    chargerTaches();
  }
}

function remplirFormulaire(t) {
  champId.value = t.id;
  champTitre.value = t.titre;
  champDescription.value = t.description || '';
  champPriorite.value = t.priorite;
  champDateLimite.value = t.date_limite || '';
  boutonValider.textContent = 'Enregistrer';
  boutonAnnuler.classList.remove('cache');
  champTitre.focus();
}


async function changerStatut(t) {
  const nouveau = t.statut === 'terminee' ? 'en_attente' : 'terminee';
  const resultat = await appeler(URL_MODIFIER, Object.assign({}, t, { statut: nouveau }));
  if (resultat) {
    afficherMessage('Statut modifié.', false);
  }
  chargerTaches(); 
}

async function supprimer(t) {
  if (!confirm('Supprimer cette tâche ?')) return;
  const resultat = await appeler(URL_SUPPRIMER, { id: t.id });
  if (resultat) {
    afficherMessage('Tâche supprimée.', false);
    chargerTaches();
  }
}


form.addEventListener('submit', ajouterOuModifier);
boutonAnnuler.addEventListener('click', reinitialiserFormulaire);
recherche.addEventListener('input', afficher);
filtreStatut.addEventListener('change', afficher);
filtrePriorite.addEventListener('change', afficher);
chargerTaches();
