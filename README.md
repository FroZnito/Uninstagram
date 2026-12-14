# Uninstagram — by FroZn

Userscript (Tampermonkey / Violentmonkey) qui **nettoie en masse ton compte Instagram** depuis le site web :
commentaires, j'aime, messages privés, publications, enregistrements, abonnements et abonnés. Il peut aussi
retrouver ce que l'application n'affiche plus grâce à l'export de données d'Instagram.

Uninstagram est le pendant Instagram d'[Undiscord Remake](https://github.com/FroZnito/Undiscord-remake) : même
interface, même moteur prudent, mêmes garde-fous.

> ⚠️ Automatiser des actions va à l'encontre des conditions d'utilisation d'Instagram, qui limite fortement les actions
> en masse (« Action bloquée »). Garde la vitesse « Équilibrée » ou « Prudente » et les pauses de sécurité :
> tu restes responsable de ton compte.

📖 **[Guide complet d'utilisation](docs/GUIDE.md)** : chaque onglet pas à pas, paramètres, sécurité et dépannage.

## Installation

1. Installe [Tampermonkey](https://www.tampermonkey.net/) ou [Violentmonkey](https://violentmonkey.github.io/).
   Sur Chrome/Edge, active aussi **« Autoriser les scripts utilisateur »** dans les détails de l'extension
   (ou le mode développeur), sinon aucun userscript ne s'exécute.
2. **[Clique ici pour installer Uninstagram](https://raw.githubusercontent.com/FroZnito/Uninstagram/main/dist/uninstagram.user.js)**
   puis valide dans Tampermonkey. Les mises à jour arrivent ensuite automatiquement.
3. Va sur <https://www.instagram.com> en étant connecté : un bouton flottant apparaît en bas à droite.
   Le raccourci **Alt + Shift + U** ouvre et ferme aussi la fenêtre.
4. Première fois ? Suis le [premier nettoyage pas à pas](docs/GUIDE.md#3-premier-nettoyage-pas-à-pas).

Pour construire le script toi-même : `npm install` puis `npm run build`, et ouvre `dist/uninstagram.user.js`.

## Ce qu'il nettoie

| Catégorie | Comment | Remarques |
| --- | --- | --- |
| **Commentaires** | « Votre activité » d'Instagram, par lots de 10 | Uniquement les tiens ; période appliquée par Instagram |
| **J'aime** | « Votre activité », par lots de 25 | Même les publications que tu ne retrouves plus |
| **Messages privés** *(bêta)* | Lit toute la conversation choisie, puis retire tes messages un par un, pour tout le monde | Aperçu exact avec dates ; seuls les messages prouvés comme étant les tiens sont touchés |
| **Mes publications** *(bêta)* | Archiver (réversible) ou supprimer | Supprimées = 30 jours dans « Récemment supprimé » |
| **Enregistrements** *(bêta)* | Retire des enregistrements et de toutes les collections | |
| **Abonnements** | Se désabonner, éventuellement seulement de ceux qui ne te suivent pas | Rythme ralenti automatiquement |
| **Abonnés** *(bêta)* | Retirer des personnes de tes abonnés | Rythme ralenti automatiquement |

## Fonctionnalités

**Filtres** : texte contenu, expression régulière, comptes à garder (jamais touchés), uniquement certains comptes,
type de publication (photo, vidéo, reel, carrousel), période (avec « plus vieux que 7 jours / 30 jours / 1 an / 2 ans »,
recalculé à chaque lancement), du plus ancien au plus récent, « seulement ceux qui ne me suivent pas »,
comptes certifiés épargnés.

**Sécurité du compte**
- **Pauses de sécurité** régulières (toutes les 150 actions, 10 minutes par défaut) pour éviter « Action bloquée ».
- **Vitesse adaptative** : ralentit dès qu'Instagram freine (429), puis réaccélère doucement.
- **Arrêt immédiat** si la session expire, si Instagram demande de confirmer ton identité ou bloque les actions,
  avec une explication et la marche à suivre. Les règles automatiques se coupent d'elles-mêmes dans ce cas.
- **Passes de vérification** : après les commentaires, j'aime et messages privés, Uninstagram relit tout et réessaie ce
  qui serait revenu.
- **Un seul nettoyage à la fois**, même avec plusieurs onglets Instagram ouverts.

**Avant de toucher à quoi que ce soit**
- **Aperçu** : trouve tout ce qui correspond sans rien modifier, décoche ce que tu veux garder, nettoie la sélection.
- Confirmation avec estimation, et saisie de « NETTOYER » pour les abonnements, abonnés, suppressions de
  publications ou plus de 500 éléments.
- **Archive** locale de ce qui a été nettoyé, exportable en HTML, JSON ou CSV.

**Export de données Instagram** (onglet *Données*) : lis ton export (`.zip`, plusieurs parties ou dossier extrait)
pour retirer **tous** tes j'aime, enregistrements et abonnements, même ceux qu'Instagram n'affiche plus.
Le fichier est lu dans ton navigateur, rien n'est envoyé ailleurs.

**Statistiques** façon « Wrapped », calculées localement depuis l'export : activité par mois, heures et jours favoris,
conversations les plus actives, comptes que tu aimes ou commentes le plus, mots et emojis favoris,
comptes qui ne te suivent pas en retour.

**Nettoyage automatique** : des règles comme « retire mes j'aime de plus de 30 jours toutes les 24 h », qui tournent
toutes seules tant qu'un onglet Instagram est ouvert (un seul onglet à la fois).

**Interface** : fenêtre déplaçable et redimensionnable, thème clair/sombre qui suit Instagram, français / anglais
(automatique), tableau de bord en direct (progression, vitesse, temps restant, derniers éléments), préréglages,
reprise d'un nettoyage interrompu, journal filtrable, mode confidentialité, notification et son de fin.

**Vie privée** : aucun serveur, aucun traqueur. Le script utilise la session déjà ouverte dans l'onglet, ne lit jamais
ton mot de passe et ne parle qu'à `instagram.com`.

## Développement

```bash
npm run dev        # build en continu + faux Instagram local sur http://localhost:8787
npm run test       # tests unitaires (moteur, filtres, Bloks, export, statistiques)
npm run typecheck
npm run check      # typecheck + tests + build
```

`npm run dev` sert un **playground** (`dev/playground.html`) qui imite Instagram en mémoire : « Votre activité »
(réponses Bloks avec les alias compacts), les routes REST, les limitations (429), les éléments qui « reviennent »,
les réponses 500 trompeuses, « Action bloquée » (`?block=N`), des conversations privées (réponses GraphQL et page avec
son menu « Retirer »), et les raccourcis globaux du site. Le bouton « export.zip d'exemple » génère un faux export de données.
La version `[DEV]` du script installée depuis `http://localhost:8787/dist/uninstagram.dev.user.js` se met à jour
toute seule et ne touche jamais au script publié.

Paramètres du playground : `?latency=40&rl=17&flaky=4&uncertain=3&block=0`. Pour les messages privés, `?dm=down` force
la méthode de secours par clics (avec `&screen=refuse` pour que les messages reviennent, `&delta=900` pour
qu'ils réapparaissent un instant avant de partir, `&react=none` pour une page illisible, `&open=10` pour l'ouvrir sur un
vieux message), et `?dm=limit|refuse|keep|blocked&dmat=6` choisit ce que répond
Instagram à partir du 6ᵉ retrait.

### Publier une version

1. Ajoute une section `## [x.y.z]` dans [CHANGELOG.md](CHANGELOG.md).
2. `npm run release -- patch` (ou `minor`, `major`, `1.2.3`) : vérifie, compile, commite et crée le tag.
3. `git push --follow-tags` : GitHub Actions crée la release, et Tampermonkey propose la mise à jour à tout le monde.

```
src/
  core/        logique pure, testée : moteur, API Instagram (REST + Bloks), pilotes, filtres, export, statistiques
  platform/    contact avec la page : session, jetons, secours par clics des messages privés, stockage, notifications
  ui/          interface Preact (signals) : état, contrôleur, règles automatiques, pages, composants, styles
  i18n/        traductions fr / en
dev/           faux Instagram (tests + playground)
tests/         Vitest
scripts/       build esbuild → dist/uninstagram.user.js
```

## Auteur

**Uninstagram** est développé par **FroZn** ([@FroZnito](https://github.com/FroZnito)).
Bugs et idées : [ouvre une issue](https://github.com/FroZnito/Uninstagram/issues).

Uninstagram n'est ni affilié à Instagram ni à Meta.

## Licence

MIT © 2026 FroZn.
