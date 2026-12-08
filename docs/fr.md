# Tidbyt

Pilotez votre afficheur pixel Tidbyt depuis Gladys, via le cloud Tidbyt.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Tidbyt** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Dans l'application mobile Tidbyt, ouvrez les réglages de votre appareil et choisissez **Get API key**. Dans l'onglet **Configuration** de l'intégration, renseignez :

- **Clé d'API** : le jeton de l'API cloud Tidbyt (gardé secret) ;
- **Identifiant de l'appareil** : l'identifiant de votre Tidbyt ;
- **Intervalle de rafraîchissement** : fréquence de lecture de l'état (une minute minimum).

Le bouton **Tester la connexion** vérifie ces deux valeurs. Le Tidbyt n'a qu'une API cloud : Gladys a besoin d'un accès Internet, il n'y a pas de mode local.

## Utilisation

L'appareil **Tidbyt** apparaît dans l'onglet Découverte. Il a deux fonctions : **Luminosité** (0 à 100 %, lecture et écriture) et **Variation automatique** (marche/arrêt). Gladys lit l'état de l'afficheur dans le cloud à l'intervalle choisi.

## Scènes et tableaux de bord

- **Déclencheurs** : _Luminosité modifiée_ (changée hors de Gladys, avec les valeurs nouvelle et précédente) et _Tidbyt injoignable_ (le cloud ne répond plus).
- **Actions** : _Envoyer une image_ (image WebP base64 de 64x32 pixels, faite avec Pixlet, affichée une fois ou gardée dans la rotation avec un identifiant d'installation), _Retirer une image_ et _Régler la luminosité_.
- **Widget** : _Tidbyt_ montre la luminosité en direct, l'état de l'afficheur et des raccourcis _Nuit_ / _Jour_.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-tidbyt/issues).
