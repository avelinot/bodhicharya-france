# Site de Bodhicharya France

Site statique construit avec [Astro](https://astro.build). Node.js 22.23 ou plus récent.

```sh
npm install
npm run dev      # site local sur http://localhost:4321
npm run build    # vérifie le code et les textes, puis crée dist/
```

## Où modifier quoi

| Contenu | Emplacement |
| --- | --- |
| Textes des pages | `src/content/pages/*.md` |
| Événements de l'agenda | `src/content/evenements/*.md` |
| Actualités | `src/content/actualites/*.md` |
| Coordonnées, accroche de l'accueil, IBAN | `src/content/donnees/centre.json` |
| Tarifs, horaires, cotisations | `src/content/donnees/*.json` |
| Photos | `src/assets/photos/` |
| Menu | `src/menu.ts` |

Les textes sont séparés du code pour pouvoir brancher un éditeur (Softr ou Pages CMS).
La construction s'arrête avec un message si un champ obligatoire manque, comme la description d'une photo.

Chaque événement peut indiquer `niveau` (pour qui) et `inscription` (adresse du formulaire). Sans `inscription`, la page renvoie vers le secrétariat.
Les groupes en ville et leur prochaine date sont dans `src/content/donnees/groupes.json`. Une date passée disparaît.
Les fermetures du centre sont dans `centre.json`, à mettre à jour avec chaque calendrier.

Les trois dernières actualités s'affichent sur l'accueil, dans « Nouvelles du centre ». Le bloc disparaît quand il n'y en a pas.

Un événement marqué `exemple: true` porte l'étiquette « Date d'exemple » et n'a pas de bouton d'inscription.
Les événements terminés disparaissent de l'agenda.

## À faire avant la mise en ligne

- Retirer ou remplacer la nouvelle fictive `src/content/actualites/derniere-retraite-exemple.md`, et vérifier les deux autres avec le centre.
- Relier l'inscription en ligne (Softr) aux vraies dates de l'agenda.
- Vérifier avec le centre la règle d'adhésion pour les groupes en ville.
- Remettre en ligne les statuts et comptes rendus, dont les pages sont vides sur l'ancien site.
- Vérifier avec le centre : tarifs, montants des cotisations (mars 2024), IBAN, délai d'annulation de 72 heures.
- Faire relire les mentions légales par le centre : directeur de la publication, téléphone de l'hébergeur, crédits des photos. Compléter la partie données personnelles quand les inscriptions en ligne seront reliées.
- Faire confirmer par le centre la réduction d'impôt sur les dons (66 % et reçu annoncés sur l'ancien site), puis l'ajouter à la page Faire un don.
- Remettre le lien de don vers aidesanghamonastique.fr quand ce site refonctionnera (erreur 500 en décembre 2026).
- Vérifier la composition du conseil d'administration (page Association).
- Vérifier que les documents hébergés sur l'ancien site restent accessibles (comptes rendus, statuts).
- Recueillir l'accord du visiteur avant de charger la carte Google Maps de la page Plan d'accès et les vidéos YouTube (cookies).
- Rediriger les adresses de l'ancien site bodhicharya-france.org.
- Faire tester le site au lecteur d'écran.

## Formulaire de contact

`public/contact.php` envoie les messages. Il lit `contact-config.php`, à placer sur le serveur dans `public_html` (l'offre Agency ne permet pas d'écrire au-dessus). Ce fichier ne va jamais dans le dépôt. Il n'affiche rien si on l'ouvre dans un navigateur :

```php
<?php
return [
    // Adresse qui reçoit les messages :
    'vers' => '',
    // Boîte mail qui les envoie, son serveur et son mot de passe :
    'de' => '',
    'smtp' => 'smtps://ssl0.ovh.net:465',
    'motdepasse' => '',
];
```

L'envoi passe par une vraie boîte mail, car `mail()` échoue sur cette offre (code 11, testé le 24 décembre 2026). Serveur OVH : `smtps://ssl0.ovh.net:465`. Serveur Hostinger : `smtps://smtp.hostinger.com:465`.

Avant la mise en ligne : utiliser la boîte contact@ (OVH) dans `de`, et mettre l'adresse du secrétariat dans `vers`.
