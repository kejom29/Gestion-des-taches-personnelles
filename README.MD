# TaskManager — Gestionnaire de tâches personnelles

## Version harmonisée

Cette version corrige les échanges entre HTML, CSS, JavaScript, PHP et le fichier JSON.

## Technologies

- HTML
- CSS
- JavaScript (Fetch API)
- PHP
- Stockage JSON (sans base de données)

## Structure

```text
Gestion-des-taches-personnelles/
├── index.html
├── css/
│   └── style.css
├── JS/
│   └── script.js
├── php/
│   ├── config.php
│   ├── afficher.php
│   ├── ajouter.php
│   ├── modifier.php
│   └── supprimer.php
├── data/
│   └── tasks.json
└── README.MD
```

## Contrat commun JavaScript / PHP

Les échanges API utilisent les champs suivants :

- `title` : titre de la tâche
- `description` : description
- `priority` : `low`, `medium` ou `high`
- `status` : `pending` ou `completed`
- `due_date` : date limite au format `AAAA-MM-JJ`, ou `null`
- `created_at` : date de création générée par PHP
- `id` : identifiant généré par PHP

Les libellés du formulaire restent en français. JavaScript convertit les valeurs du formulaire vers les valeurs attendues par PHP.

## Installation avec WAMP

1. Démarrer Wampserver et attendre que l'icône soit verte.
2. Copier le dossier du projet dans le répertoire `www` de l'installation WAMP active.
   - Exemple : `C:\\wamp64\\www\\Gestion-des-taches-personnelles`
3. Vérifier que `data/tasks.json` contient exactement `[]`.
4. Ouvrir dans le navigateur :
   `http://localhost/Gestion-des-taches-personnelles/`

## Fonctionnalités à tester

1. Ajouter une tâche avec titre, description, priorité et date limite.
2. Vérifier que la tâche apparaît et que les statistiques se mettent à jour.
3. Recharger la page et vérifier que la tâche est toujours présente.
4. Rechercher une tâche.
5. Filtrer par statut et priorité.
6. Modifier une tâche.
7. Cocher / décocher une tâche terminée.
8. Supprimer une tâche.

## Notes

- Le dossier `JS` reste volontairement en majuscules, conformément à la structure retenue par l'équipe.
- Le stockage est effectué dans `data/tasks.json`. Aucune base de données MySQL ou MariaDB n'est utilisée.
- Le serveur web doit avoir le droit d'écriture sur `data/tasks.json` pour enregistrer les tâches.
- Cette archive contient le code harmonisé, mais le test final doit être effectué dans WAMP sur l'ordinateur de l'équipe.
