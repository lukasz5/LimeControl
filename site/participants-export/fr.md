# LimeControl : export des participants de plusieurs questionnaires — extension pour LimeSurvey

[Polski](pl.md) · [English](en.md) · [Deutsch](de.md)

LimeSurvey exporte les participants questionnaire par questionnaire. Cette extension réunit les listes de participants de plusieurs questionnaires dans un seul fichier Excel ou CSV, avec l’identifiant et le titre du questionnaire sur chaque ligne.

Il s’agit d’un produit indépendant de LimeControl. Il n’est ni réalisé ni approuvé par LimeSurvey GmbH. LimeSurvey est une marque de LimeSurvey GmbH.

## Fonctions

- Recherche des questionnaires par titre ou identifiant et sélection multiple.
- Attributs supplémentaires regroupés selon leur description. « Service » occupe une seule colonne, même s’il s’agit de `attribute_1` dans un questionnaire et de `attribute_4` dans un autre. Les attributs sans description sont regroupés selon leur nom technique.
- Filtres : questionnaire terminé ou non, invitation envoyée ou non, langue du participant.
- Choix des colonnes et du format : Excel (.xlsx), CSV avec points-virgules ou virgules (UTF-8).
- Lecture des champs chiffrés par LimeSurvey.
- Interface en polonais, anglais, français et allemand, selon la langue choisie à la connexion.

## Installation

1. Dans LimeSurvey, ouvrez **Configuration → Extensions** (Plugins) et téléversez `LimeControlParticipantsExport-<version>.zip`.
2. Activez l’extension. **Export des participants** apparaît dans le menu supérieur.

L’installation demande les droits d’administrateur de LimeSurvey. Les fichiers Excel nécessitent l’extension PHP `zip` ; le format CSV fonctionne sans elle.

## Permissions et données personnelles

Chaque utilisateur voit uniquement les questionnaires pour lesquels il a la permission **Participants : exporter**, la même que pour l’export intégré à LimeSurvey. L’extension la vérifie de nouveau au téléchargement.

L’extension lit seulement les données, ne crée aucune table et n’envoie rien ailleurs. Le fichier temporaire est supprimé après le téléchargement. Le fichier téléchargé contient des données personnelles et, si vous gardez cette colonne, les codes d’accès aux questionnaires.

Dans le CSV, les valeurs qui commencent par `=`, `+`, `-` ou `@` reçoivent une apostrophe pour qu’un tableur ne les exécute pas comme formules. Cela concerne aussi les numéros de téléphone avec `+`. Vous pouvez désactiver cette option. Dans le fichier Excel, les valeurs restent inchangées, car elles sont enregistrées comme texte.

## Compatibilité

La version 1.0.0 a été testée avec LimeSurvey 6.5.1, 6.15.12, 7.10.0 et 7.16.0 sous PHP 8.3 ; 6.15.12, 7.10.0 et 7.16.0 avec MariaDB et PostgreSQL. Elle s’installe à partir de LimeSurvey 6.5 dans la série 6 et de 7.10 dans la série 7. Les versions intermédiaires n’ont pas été testées séparément. LimeSurvey 6.5.1 ne prend pas en charge PHP 8.3 : un appel obsolète a donc été corrigé dans la copie de test. Sur votre serveur, utilisez une version de PHP prise en charge par votre LimeSurvey.

Licence : GPL-2.0-or-later.
