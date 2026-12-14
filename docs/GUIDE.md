# Guide d'Uninstagram

**Uninstagram by FroZn** — guide complet d'utilisation (version 1.1).

Uninstagram est un userscript (Tampermonkey / Violentmonkey) qui **nettoie en masse ton compte Instagram** depuis le
site web : commentaires, j'aime, messages privés, publications, enregistrements, abonnements et abonnés.

> ⚠️ Automatiser des actions va à l'encontre des conditions d'utilisation d'Instagram. Instagram limite fortement les
> actions en masse et peut bloquer temporairement ton compte (« Action bloquée »). Garde la vitesse « Équilibrée »
> ou « Prudente » et les pauses de sécurité : tu restes responsable de l'usage de cet outil.

## Sommaire

1. [Installation](#1-installation)
2. [Ouvrir l'outil](#2-ouvrir-loutil)
3. [Premier nettoyage pas à pas](#3-premier-nettoyage-pas-à-pas)
4. [Onglet Nettoyage](#4-onglet-nettoyage)
5. [Onglet Automatique](#5-onglet-automatique)
6. [Onglet Données](#6-onglet-données)
7. [Onglet Statistiques](#7-onglet-statistiques)
8. [Archive et Journal](#8-archive-et-journal)
9. [Paramètres](#9-paramètres)
10. [Ne pas se faire bloquer](#10-ne-pas-se-faire-bloquer)
11. [Sécurité et confidentialité](#11-sécurité-et-confidentialité)
12. [Dépannage](#12-dépannage)
13. [Pour les développeurs](#13-pour-les-développeurs)

---

## 1. Installation

1. Installe l'extension [Tampermonkey](https://www.tampermonkey.net/) ou [Violentmonkey](https://violentmonkey.github.io/).
2. **Chrome / Edge uniquement** : ouvre les détails de l'extension et active **« Autoriser les scripts utilisateur »**
   (ou le mode développeur). Sans ça, aucun userscript ne s'exécute.
3. Ouvre le lien d'installation :
   **[uninstagram.user.js](https://raw.githubusercontent.com/FroZnito/Uninstagram/main/dist/uninstagram.user.js)**,
   puis valide dans Tampermonkey.
4. Recharge Instagram dans ton navigateur (<https://www.instagram.com>) et connecte-toi si besoin.

Les **mises à jour sont automatiques** : Tampermonkey vérifie régulièrement le lien ci-dessus et te propose chaque
nouvelle version.

## 2. Ouvrir l'outil

Deux façons d'ouvrir la fenêtre :

- le **bouton flottant** en bas à droite d'Instagram (il se masque dans Paramètres → Général) ;
- le raccourci clavier **Alt + Shift + U**, qui marche toujours.

La fenêtre se déplace en la tirant par son en-tête et se redimensionne par le coin en bas à droite. Elle retient sa
position, sa taille, tes réglages et tes filtres.

Le menu de gauche donne accès aux sept onglets : **Nettoyage**, **Automatique**, **Données**, **Statistiques**,
**Archive**, **Journal** et **Paramètres**. En bas, ta carte de compte indique si tout est prêt (point vert et ton nom
d'utilisateur).

## 3. Premier nettoyage pas à pas

1. Ouvre Uninstagram (**Alt + Shift + U**) et vérifie que ton compte apparaît en bas du menu.
2. Dans **Nettoyage**, coche ce que tu veux nettoyer, par exemple **Commentaires**.
3. Ouvre **Filtres** si tu veux limiter : par exemple *Plus vieux que → 1 an* pour garder ton activité récente.
4. Clique sur **Aperçu** : Uninstagram cherche tout ce qui correspond **sans rien modifier**. Décoche ce que tu veux
   garder.
5. Clique sur **Nettoyer la sélection** et confirme. Le tableau de bord montre la progression, la vitesse et le temps
   restant. Tu peux mettre en pause ou arrêter à tout moment.

Conseil : commence par une petite période ou une seule catégorie pour voir comment ton compte réagit.

## 4. Onglet Nettoyage

### Que nettoyer

Coche une ou plusieurs catégories. Elles sont traitées l'une après l'autre.

- **Commentaires** : tous les commentaires que tu as écrits, sur toutes les publications et tous les reels. Uninstagram
  passe par l'écran « Votre activité » d'Instagram et supprime par lots de 10, comme le bouton « Sélectionner » du site.
  Seuls tes propres commentaires sont concernés.
- **J'aime** : retire tes j'aime par lots de 25, y compris sur des publications que tu ne retrouverais plus.
- **Messages privés** *(bêta)* : ouvre d'abord la conversation dans Instagram (Messages) pour la choisir. Uninstagram lit
  toute la conversation, garde uniquement les messages dont il est prouvé qu'ils sont de toi, puis les retire un par un
  pour tout le monde. Une fois lancé, tu peux changer de page dans Instagram : garde seulement l'onglet ouvert.
  L'aperçu indique s'il est **exact** ou **incomplet** (Instagram n'a pas tout donné), et combien de messages sont
  laissés de côté : les messages éphémères ou à vue unique, et ceux dont l'auteur n'est pas certain.
- **Mes publications** *(bêta)* : choisis **Archiver** (masquées de ton profil, restaurables depuis Profil → Archive)
  ou **Supprimer** (elles restent 30 jours dans « Récemment supprimé », puis disparaissent).
- **Enregistrements** *(bêta)* : vide tes publications enregistrées, collections comprises.
- **Abonnements** : se désabonner. Instagram est très strict sur ce point : la vitesse est ralentie automatiquement et
  des pauses régulières sont prises. Compte plusieurs jours pour des milliers de comptes.
- **Abonnés** *(bêta)* : retire des personnes de tes abonnés, au même rythme prudent.

### Filtres

- **Contient le texte** : commentaire, légende, message ou nom du compte. Les accents et majuscules sont ignorés.
- **Expression régulière** : pour les cas avancés, par exemple `/^(ok|lol)$/i`.
- **Comptes à garder** : jamais touchés (leurs publications, ta conversation avec eux, ton abonnement). Sépare-les par
  des virgules : `@ami, famille.officielle`. Les liens de profil fonctionnent aussi, même partagés depuis l'application.
  Si un nom est illisible, il s'affiche en rouge et rien ne démarre tant qu'il n'est pas corrigé.
- **Uniquement ces comptes** : laisse vide pour tous.
- **Type de publication** : photo, vidéo, reel, carrousel (pour les j'aime, publications et enregistrements).
- **Période** : *Après* / *Avant*, ou un raccourci *Plus vieux que 7 jours / 30 jours / 1 an / 2 ans*, recalculé à
  chaque lancement (idéal pour les règles automatiques). Pour les commentaires et j'aime, c'est Instagram lui-même qui
  applique la période (date du commentaire, date du j'aime). Pour les messages privés, c'est la date d'envoi exacte.
- **Commencer par les plus anciens** : commentaires et j'aime.
- **Seulement ceux qui ne me suivent pas** : Uninstagram lit d'abord tes abonnés pour savoir qui te suit en retour. S'il
  n'arrive pas à les lire en entier, il ne se désabonne de personne. Si tu nettoies aussi tes abonnés, ils ne sont
  retirés qu'une fois les abonnements traités en entier.
- **Ignorer les comptes certifiés**.

Par prudence, un élément **sans date** n'est jamais nettoyé quand une période est définie.

### Préréglages

**Enregistrer** garde tes catégories, tes filtres et le choix archiver/supprimer sous un nom. Un clic sur le
préréglage les réapplique.

### Aperçu, nettoyage et confirmation

- **Aperçu** liste tout ce qui correspond sans rien modifier. Tu peux décocher des éléments pendant la recherche, puis
  **Nettoyer la sélection**, ou exporter la liste. Si tu l'arrêtes en route, un bandeau rappelle que la liste est partielle.
- **Nettoyer** demande une confirmation avec le nombre estimé d'éléments. Pour les abonnements, les abonnés, la
  suppression de publications ou plus de 500 éléments, il faut taper **NETTOYER**.
- Pendant le nettoyage : **Pause**, **Reprendre**, **Arrêter**. La vitesse se règle en direct dans Paramètres.
- Après les commentaires, j'aime et messages privés, Uninstagram relit tout (**passes de vérification**) et réessaie
  ce qui serait revenu : Instagram « oublie » parfois un élément d'un lot. Ce qui est toujours là à la fin est compté
  comme un échec.
- **« Incomplet »** à la fin : rien n'a pu être nettoyé, Instagram a bloqué l'action, ou il n'a pas tout donné à lire. Le
  bandeau dit laquelle de ces raisons ; relance plus tard pour le reste.
- **Ce que tu ajoutes pendant le nettoyage** (publication, j'aime, message, abonnement…) n'en fait pas partie. Si la liste
  des abonnements, des abonnés ou des enregistrements ne peut pas être lue au départ, cette catégorie est marquée en échec
  plutôt que relue plus tard avec tes ajouts.
- Si la page est rechargée en plein nettoyage, un bandeau propose de **reprendre** là où tu en étais, sur le même compte.
  Ce que tu as publié ou aimé entre-temps n'est pas touché. Instagram ne date ni les abonnements, ni les abonnés, ni les
  enregistrements : si leur liste doit être relue, une confirmation te prévient que les ajouts récents partiront aussi.
  Les messages privés ne sont jamais enregistrés : refais un
  aperçu. Une sélection de plus de 5000 éléments n'est pas gardée en entier, et le bandeau dit combien il en manque. Un
  seul nettoyage interrompu est gardé : en lancer un autre prend sa place, et la confirmation te prévient.
- **Un seul nettoyage à la fois** : si un autre onglet Instagram en fait déjà un, attends sa fin ou arrête-le là-bas.

## 5. Onglet Automatique

Les règles lancent un nettoyage à intervalle régulier (toutes les 6 h, 12 h, 24 h, 3 jours ou 7 jours) tant qu'un
onglet Instagram est ouvert.

1. Prépare la configuration dans **Nettoyage** (catégories et filtres). Utilise *Plus vieux que* pour garder ton
   activité récente.
2. Dans **Automatique**, donne un nom, choisis la fréquence, coche la case de confirmation et crée la règle.

Chaque règle est liée au compte avec lequel tu l'as créée : elle ne tourne jamais sur un autre. Les règles créées avant la
version 1.1 sont en pause depuis la mise à jour : réactive-les pour les lier au compte connecté.

Chaque règle se met en pause, se lance à la main ou se supprime en un clic, et affiche son dernier résultat.
L'interrupteur général les met toutes en pause, dans tous les onglets. Les règles ne s'exécutent que dans un seul onglet à
la fois, attendent 90 secondes après le chargement de la page et ne démarrent jamais pendant un autre nettoyage.

Les messages privés ne peuvent pas être nettoyés automatiquement (il faut choisir une conversation).
Si Instagram bloque une action ou demande de confirmer ton identité, même pendant un nettoyage lancé à la main, **les règles
se désactivent d'elles-mêmes** et une notification te prévient.

## 6. Onglet Données

L'export de données d'Instagram contient tout ton historique, y compris ce que l'application ne montre plus.

### Obtenir l'export

1. Espace Comptes → Vos informations et autorisations → **Télécharger vos informations**.
2. Choisis « Une partie de vos informations » : Activité (j'aime, commentaires, enregistrements, messages) et Relations.
3. Format **JSON**, période « Depuis le début », qualité des médias basse (plus léger).
4. Quand l'e-mail arrive, télécharge le `.zip` (ou les parties) et choisis-le dans l'onglet.

Tu peux aussi choisir un **dossier déjà extrait**. Le fichier est lu dans ton navigateur : il ne quitte jamais ton
ordinateur, et seuls les fichiers utiles sont décompressés (pas les photos ni les vidéos).

### Nettoyer depuis l'export

Coche **Retirer les j'aime**, **Retirer des enregistrements** ou **Se désabonner** : le nombre d'éléments qui
correspondent à tes filtres de l'onglet Nettoyage est affiché. **Aperçu** puis **Nettoyer** fonctionnent comme
d'habitude. Si l'export vient d'un autre compte que celui connecté, ou si on ne peut pas le savoir, une confirmation te le
rappelle. Pour les abonnements, chaque nom est recherché sur Instagram avant le désabonnement ; un compte supprimé est
simplement ignoré, et un compte certifié aussi si tu as demandé à les épargner. Avec « Seulement ceux qui ne me suivent
pas », tes abonnés du moment sont relus avant de commencer, car l'export peut dater.

Les commentaires et messages de l'export n'ont pas d'identifiant utilisable : ils servent aux statistiques.

## 7. Onglet Statistiques

Une fois l'export importé, l'onglet affiche ton activité façon « Wrapped », calculée localement :

- messages envoyés, conversations, date de début, jour record et jours actifs ;
- activité par mois (messages, commentaires, j'aime), par heure et par jour de la semaine ;
- tes conversations les plus actives, les comptes que tu aimes ou commentes le plus ;
- tes mots et emojis favoris, la longueur moyenne de tes messages, ta part d'activité nocturne ;
- tes abonnements et abonnés, et le nombre de comptes qui ne te suivent pas en retour.

## 8. Archive et Journal

- **Archive** : copie locale de tout ce qui a été nettoyé pendant la session de navigation (texte, compte, date,
  lien). Recherche, filtre par catégorie, export **HTML** (lisible), **JSON** ou **CSV**. Exporte-la avant de fermer
  l'onglet : elle n'est pas conservée après.
- **Journal** : tout ce qu'a fait Uninstagram, filtrable par niveau (détails, info, succès, avertissements, erreurs),
  avec défilement automatique, copie et export en `.txt`.

## 9. Paramètres

### Compte
Ton compte détecté et un bouton **Actualiser**. Si Instagram ne donne pas ton @, c'est ton identifiant (`ID 123…`) qui
s'affiche : ça n'empêche rien.

### Vitesse
- **Prudente** (6 s entre deux actions), **Équilibrée** (3,5 s, par défaut), **Rapide** (2 s) ou **Personnalisée**.
- Les abonnements et abonnés vont 4 fois plus lentement, les publications 2 fois.
- Les messages privés ont leur propre rythme : environ un message toutes les 4 s en Prudente, 1,5 s en Équilibrée et 1 s
  en Rapide, jamais moins de 0,8 s.
- **Vitesse adaptative** : ralentit dès qu'Instagram freine, puis réaccélère.
- **Tentatives par action** et **Passes de vérification** (commentaires, j'aime et messages privés).

### Pauses de sécurité
Une pause toutes les N actions (150 par défaut) pendant N minutes (10 par défaut). Recommandé : toutes les 100 à 200
actions. Sans pause, les longs nettoyages finissent souvent bloqués. Les messages privés ont des pauses plus courtes :
30 secondes tous les 50 messages et 3 minutes tous les 250. Régler les pauses sur 0 action les coupe toutes.

### Sécurité
Demander une confirmation, **mode confidentialité** (floute textes, noms et images, pratique pour partager ton écran),
**archive locale**.

### Fin
Notification du navigateur et son quand c'est terminé.

### Général
Langue (automatique, français, anglais), thème (comme Instagram, sombre, clair), bouton flottant, raccourci clavier.

### À propos
Version, auteur, lien vers le dépôt GitHub, et bouton **Réinitialiser les paramètres**.

## 10. Ne pas se faire bloquer

Instagram surveille le rythme des actions. Quelques règles simples :

- Garde **Équilibrée** ou **Prudente**, la vitesse adaptative et les pauses de sécurité.
- Fractionne les gros nettoyages : quelques centaines d'actions par jour pour les abonnements.
- Messages privés : Instagram ne publie aucune limite. Des utilisateurs racontent des blocages de 12 à 24 h en allant trop
  vite, ou après environ 700 messages d'affilée. Commence par une petite conversation et étale les grosses sur plusieurs
  jours.
- Si tu vois **« Instagram a bloqué l’action temporairement »**, arrête pour aujourd'hui. Insister prolonge le blocage.
  Reprends le lendemain en vitesse Prudente : la session interrompue peut être reprise.
- Si Instagram **demande de confirmer que c'est toi**, ouvre Instagram, valide, puis attends quelques heures.
- Si **la session a expiré**, reconnecte-toi puis reprends depuis l'onglet Nettoyage.

Dans ces trois cas, Uninstagram s'arrête de lui-même et explique quoi faire.

## 11. Sécurité et confidentialité

- **Aucun mot de passe** : Uninstagram utilise la session déjà ouverte dans l'onglet, comme le site lui-même.
- **Aucune donnée ne quitte ton navigateur** : pas de serveur tiers, pas de statistiques d'usage. Le script ne parle
  qu'à `instagram.com`. L'export de données est lu localement.
- **Ce qui est mémorisé** (dans le stockage local d'instagram.com) : réglages, filtres, préréglages, règles
  automatiques, position de la fenêtre et nettoyage interrompu (sans les messages privés).
- **Protections intégrées** : aperçu sans risque, confirmation avant nettoyage, saisie de « NETTOYER » pour les
  actions lourdes, comptes à garder, éléments sans date jamais nettoyés quand une période est définie, arrêt immédiat
  sur blocage.
- La fenêtre est isolée d'Instagram : ce que tu tapes, colles ou déposes dedans n'atteint jamais le site.

## 12. Dépannage

**Le bouton flottant n'apparaît pas.**
Utilise **Alt + Shift + U**. Si rien ne s'ouvre, vérifie que le script est activé dans Tampermonkey et, sur Chrome /
Edge, que **« Autoriser les scripts utilisateur »** est coché. Vérifie aussi que le bouton flottant n'est pas désactivé
dans Paramètres → Général.

**« Aucun compte connecté ».**
Connecte-toi à Instagram dans cet onglet, puis **Paramètres → Compte → Actualiser**.

**« Instagram a changé quelque chose ».**
Instagram modifie régulièrement son site. Ouvre une issue avec le journal exporté : la correction arrive en général
vite. Pour les commentaires et j'aime, Uninstagram passe automatiquement à une méthode de secours élément par élément.

**Les messages privés ne partent pas.**
Regarde le **Journal** : chaque refus y est noté avec la réponse d'Instagram, et Uninstagram s'arrête après quelques refus
de suite. Les vieux messages (envoyés avant 2022 environ) ne peuvent parfois être retirés que depuis l'application mobile.

**« Garde la conversation ouverte et visible ».**
Instagram n'a pas répondu à la lecture directe : Uninstagram passe alors par la page, en cliquant comme toi (options du
message, « Retirer », confirmation). L'aperçu reste exact, mais c'est plus lent : environ 20 messages par minute. Garde la
conversation ouverte et l'onglet au premier plan ; si l'onglet est caché, le nettoyage attend ton retour. Si ça arrive
souvent, signale-le avec le journal exporté.

**« Un nettoyage est déjà en cours dans un autre onglet Instagram ».**
Uninstagram ne fait qu'un nettoyage à la fois, tous onglets confondus, pour ne pas doubler la vitesse sans le vouloir.
Retourne dans l'autre onglet pour le suivre ou l'arrêter.

**« Instagram demande de ralentir : reprise à … ».**
Instagram a limité les actions. Uninstagram attend, en général 15 minutes pour les messages privés, puis reprend tout
seul. Si la limite revient aussitôt, il s'arrête : continue un autre jour.

**Beaucoup de « Limites ».**
C'est Instagram qui demande de ralentir. Passe en vitesse **Prudente** et garde la **vitesse adaptative**.

**Une règle automatique ne se lance pas.**
Vérifie qu'un onglet Instagram est ouvert, que l'interrupteur **Règles automatiques activées** et la règle sont actifs,
et attends 90 secondes après le chargement de la page. Après un blocage, l'interrupteur se coupe : réactive-le quand
tout est rentré dans l'ordre.

**Signaler un bug.**
Onglet **Journal → Exporter**, puis ouvre une issue sur
[GitHub](https://github.com/FroZnito/Uninstagram/issues) en joignant le fichier (active d'abord le mode
confidentialité si tu fais une capture d'écran).

## 13. Pour les développeurs

Voir le [README](../README.md#développement) : faux Instagram local pour tester sans compte (`npm run dev`), tests
(`npm test`) et publication automatisée des versions (`npm run release`).

---

Uninstagram by FroZn — licence MIT. Ni affilié à Instagram ni à Meta.
