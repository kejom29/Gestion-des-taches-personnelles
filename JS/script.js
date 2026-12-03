// TaskManager - JavaScript
// Contrat commun avec PHP : title, description, priority, status, due_date
// Priorités API : low, medium, high
// Statuts API : pending, completed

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

const PRIORITE_VERS_API = {
  basse: 'low',
  moyenne: 'medium',
  haute: 'high'
};

const PRIORITE_VERS_UI = {
  low: 'basse',
  medium: 'moyenne',
  high: 'haute'
};

const STATUT_VERS_API = {
  en_attente: 'pending',
  terminee: 'completed'
};

const STATUT_VERS_UI = {
  pending: 'en_attente',
  completed: 'terminee'
};

const LIBELLE_PRIORITE = {
  basse: 'Basse',
  moyenne: 'Moyenne',
  haute: 'Haute'
};

const LIBELLE_STATUT = {
  en_attente: 'En attente',
  terminee: 'Terminée'
};

let taches = [];

function afficherMessage(texte, erreur = false) {
  messageErreur.classList.add('cache');
  messageSucces.classList.add('cache');

  const zone = erreur ? messageErreur : messageSucces;
  zone.textContent = texte;
  zone.classList.remove('cache');
}

async function appeler(url, donnees = null, methode = 'GET') {
  boutonValider.disabled = true;

  try {
    const options = { method: methode };

    if (donnees !== null) {
      options.headers = { 'Content-Type': 'application/json' };
      options.body = JSON.stringify(donnees);
    }

    const reponse = await fetch(url, options);
    let resultat;

    try {
      resultat = await reponse.json();
    } catch {
      throw new Error('Le serveur a renvoyé une réponse invalide.');
    }

    if (!reponse.ok) {
      throw new Error(resultat.error || resultat.message || 'Erreur du serveur.');
    }

    return resultat;
  } catch (erreur) {
    afficherMessage(erreur.message || 'Erreur réseau.', true);
    return null;
  } finally {
    boutonValider.disabled = false;
  }
}

async function chargerTaches() {
  const resultat = await appeler(URL_AFFICHER);

  if (!resultat) return;

  if (!Array.isArray(resultat.tasks)) {
    afficherMessage('Format de réponse inattendu depuis afficher.php.', true);
    return;
  }

  taches = resultat.tasks;
  afficher();
}

function afficher() {
  const texte = recherche.value.trim().toLowerCase();
  liste.textContent = '';

  const visibles = taches.filter((tache) => {
    const titre = tache.title || '';
    const description = tache.description || '';
    const statutUI = STATUT_VERS_UI[tache.status] || '';
    const prioriteUI = PRIORITE_VERS_UI[tache.priority] || '';

    const bonTexte = (titre + ' ' + description).toLowerCase().includes(texte);
    const bonStatut =
      filtreStatut.value === 'tous' || statutUI === filtreStatut.value;
    const bonnePriorite =
      filtrePriorite.value === 'toutes' || prioriteUI === filtrePriorite.value;

    return bonTexte && bonStatut && bonnePriorite;
  });

  aucuneTache.classList.toggle('cache', visibles.length !== 0);

  visibles.forEach((tache) => {
    liste.appendChild(creerLigne(tache));
  });

  const terminees = taches.filter((tache) => tache.status === 'completed').length;
  statTotal.textContent = taches.length;
  statTerminees.textContent = terminees;
  statEnAttente.textContent = taches.length - terminees;
}

function creer(balise, classe = '', texte = undefined) {
  const element = document.createElement(balise);
  if (classe) element.className = classe;
  if (texte !== undefined) element.textContent = texte;
  return element;
}

function formaterDate(dateISO) {
  if (!dateISO) return '-';
  const date = new Date(dateISO + (dateISO.length === 10 ? 'T00:00:00' : ''));
  return Number.isNaN(date.getTime()) ? dateISO : date.toLocaleDateString('fr-FR');
}

function creerLigne(tache) {
  const prioriteUI = PRIORITE_VERS_UI[tache.priority] || 'moyenne';
  const statutUI = STATUT_VERS_UI[tache.status] || 'en_attente';

  const ligne = creer('div', 'tache prio-' + prioriteUI);
  ligne.dataset.id = tache.id;
  ligne.dataset.statut = statutUI;
  ligne.dataset.priorite = prioriteUI;

  const gauche = creer('div', 'tache-gauche');

  const caseFaite = creer('input', 'tache-faite');
  caseFaite.type = 'checkbox';
  caseFaite.checked = tache.status === 'completed';
  caseFaite.setAttribute('aria-label', 'Terminée');
  caseFaite.addEventListener('change', () => changerStatut(tache));

  const contenu = document.createElement('div');
  const ligneTitre = creer('div', 'tache-titre-ligne');

  ligneTitre.appendChild(creer('span', 'tache-titre', tache.title || ''));
  ligneTitre.appendChild(creer(
    'span',
    'etiquette prio-' + prioriteUI,
    LIBELLE_PRIORITE[prioriteUI]
  ));
  ligneTitre.appendChild(creer(
    'span',
    'tache-statut',
    LIBELLE_STATUT[statutUI]
  ));

  const dates = creer('div', 'tache-dates');
  const dateCreation = tache.created_at
    ? formaterDate(tache.created_at.substring(0, 10))
    : '-';

  dates.appendChild(creer('span', '', 'Création : ' + dateCreation));
  dates.appendChild(creer('span', '', 'Limite : ' + formaterDate(tache.due_date)));

  contenu.appendChild(ligneTitre);
  contenu.appendChild(creer('p', 'tache-desc', tache.description || ''));
  contenu.appendChild(dates);

  gauche.appendChild(caseFaite);
  gauche.appendChild(contenu);

  const boutons = creer('div', 'tache-boutons');

  const btnModifier = creer('button', 'bouton bouton-petit bouton-editer', 'Modifier');
  btnModifier.type = 'button';
  btnModifier.addEventListener('click', () => remplirFormulaire(tache));

  const btnSupprimer = creer('button', 'bouton bouton-petit bouton-supprimer', 'Supprimer');
  btnSupprimer.type = 'button';
  btnSupprimer.addEventListener('click', () => supprimer(tache));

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
    champTitre.focus();
    return;
  }

  const donnees = {
    title: champTitre.value.trim(),
    description: champDescription.value.trim(),
    priority: PRIORITE_VERS_API[champPriorite.value],
    due_date: champDateLimite.value || null
  };

  const modification = champId.value !== '';
  let resultat;

  if (modification) {
    donnees.id = champId.value;
    const ancienne = taches.find((tache) => String(tache.id) === champId.value);
    donnees.status = ancienne ? ancienne.status : 'pending';
    resultat = await appeler(URL_MODIFIER, donnees, 'POST');
  } else {
    resultat = await appeler(URL_AJOUTER, donnees, 'POST');
  }

  if (resultat) {
    afficherMessage(modification ? 'Tâche modifiée.' : 'Tâche ajoutée.');
    reinitialiserFormulaire();
    await chargerTaches();
  }
}

function remplirFormulaire(tache) {
  champId.value = tache.id;
  champTitre.value = tache.title || '';
  champDescription.value = tache.description || '';
  champPriorite.value = PRIORITE_VERS_UI[tache.priority] || 'moyenne';
  champDateLimite.value = tache.due_date || '';
  boutonValider.textContent = 'Enregistrer';
  boutonAnnuler.classList.remove('cache');
  champTitre.focus();
}

async function changerStatut(tache) {
  const nouveauStatut =
    tache.status === 'completed' ? 'pending' : 'completed';

  const resultat = await appeler(
    URL_MODIFIER,
    { id: tache.id, status: nouveauStatut },
    'POST'
  );

  if (resultat) {
    afficherMessage('Statut modifié.');
    await chargerTaches();
  }
}

async function supprimer(tache) {
  if (!confirm('Supprimer cette tâche ?')) return;

  const resultat = await appeler(
    URL_SUPPRIMER,
    { id: tache.id },
    'POST'
  );

  if (resultat) {
    afficherMessage('Tâche supprimée.');
    await chargerTaches();
  }
}

form.addEventListener('submit', ajouterOuModifier);
boutonAnnuler.addEventListener('click', reinitialiserFormulaire);
recherche.addEventListener('input', afficher);
filtreStatut.addEventListener('change', afficher);
filtrePriorite.addEventListener('change', afficher);

chargerTaches();
