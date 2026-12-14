# Journal des versions

Toutes les évolutions notables d'Uninstagram by FroZn.

## [1.1.0] — 2026-12-14

### Corrections
- **Photo de profil et @** : ils sont maintenant lus directement dans la page Instagram, sans requête, avec plusieurs
  solutions de secours.
- **Aperçu des messages privés** : il lit toute la conversation au lieu de ce qui est affiché à l'écran. Texte, type et
  date de chaque message sont exacts, et l'aperçu signale ce qui est laissé de côté ou s'il est incomplet.
- **Nettoyage des messages privés** : il ne dépend plus des menus de la page. Un message n'est compté comme retiré que si
  Instagram le confirme ; sinon la conversation est relue avant de réessayer.
- Une sélection de l'aperçu est toujours nettoyée dans sa conversation, même si une autre est ouverte entre-temps.
- **Reprise d'un nettoyage interrompu** : une tâche reprise pouvait être mélangée avec la suivante, et une très grande
  sélection pouvait devenir « tout nettoyer ». Corrigé. La reprise garde aussi l'ordre choisi, une sélection par compte,
  et dit combien d'éléments n'ont pas pu être gardés. Ce que tu as publié ou aimé depuis l'interruption n'est pas touché.
  Instagram ne date ni les abonnements ni les enregistrements : si une de ces listes doit être relue, l'outil demande
  d'abord ton accord.
- **Ce que tu ajoutes pendant un long nettoyage** (publication, j'aime, message, enregistrement, abonnement…) n'est plus
  emporté avec le reste.
- **Publications cosignées** : celles d'un autre compte, affichées sur ton profil, sont laissées de côté. Tu ne peux pas les
  retirer, et quelques refus de suite arrêtaient tout le nettoyage.
- **Comptes à garder** : un lien de profil partagé depuis l'application (avec `?igsh=…`) est maintenant reconnu. Un compte
  illisible est signalé et bloque le lancement, au lieu d'être ignoré en silence.
- **Refus d'Instagram** : un commentaire ou un j'aime refusé (« Action bloquée »…) pouvait être compté comme nettoyé. Il
  ne l'est plus, et le nettoyage s'arrête.
- **Plusieurs comptes** : changer de compte arrête le nettoyage en cours. Un aperçu, une règle ou une reprise ne
  s'applique plus jamais à un autre compte que le sien, et l'export d'un autre compte demande une confirmation.
- **Comptes honnêtes** : un élément toujours là après la dernière vérification est compté comme un échec. Un nettoyage
  bloqué, arrêté, en échec ou entièrement refusé n'est plus annoncé « terminé », et un aperçu arrêté en route est signalé
  comme partiel. Une réponse sans liste n'est plus prise pour « rien à nettoyer ».
- **Plusieurs onglets** : un seul nettoyage à la fois. Deux onglets ne peuvent plus agir en même temps, ni lancer deux
  fois la même règle.
- **Export de données** : les comptes certifiés sont épargnés si tu l'as demandé, et « ne me suivent pas » n'est plus
  deviné quand l'export ne contient pas tes abonnés. Avant de se désabonner, l'outil relit tes abonnés du moment : un vieil
  export ne fait plus perdre quelqu'un qui te suit depuis.
- Stockage du navigateur plein : le nettoyage interrompu est réduit à ce qui tient, ou l'outil te prévient qu'il n'a pas
  pu être gardé.
- Nettoyer la sélection d'un aperçu fait avec une période n'ignore plus les éléments dont la date n'est pas connue.
- Ton propre @ dans « Comptes à garder » est maintenant respecté.
- Une personne présente dans Abonnements et Abonnés se coche séparément dans chaque liste.
- **Abonnements et Abonnés nettoyés ensemble**, avec « ne me suivent pas » : si les abonnements n'ont pas pu être traités en
  entier, tes abonnés sont gardés. Sans eux, on ne saurait plus qui te suit en retour.
- Un ordinateur dont l'heure est fausse ne décale plus ce qui compte comme ajouté après ton clic.

### Ajouts
- **Messages privés plus rapides** : environ 40 messages par minute en vitesse Équilibrée, avec des pauses courtes et
  régulières. Plus besoin de garder la conversation affichée.
- **Filtre de période** pour les messages privés.
- **Arrêt protecteur** : après quelques refus de suite, ou si la limite d'Instagram revient juste après une pause.
- **Vérification finale** : la conversation est relue à la fin et les messages revenus sont retirés à nouveau.
- La confirmation dit ce que devient chaque type d'élément : par exemple, une publication archivée reste récupérable.
- **Secours par la page** entièrement réécrit, utilisé seulement si Instagram ne répond plus à la lecture directe.
  Chaque message est reconnu par son identifiant, jamais par son texte ; la confirmation est vérifiée avant d'être validée.
- La pause demandée par Instagram est affichée, avec l'heure de reprise.

### Changement
- **Règles automatiques** : une règle est maintenant liée à un seul compte. Celles créées avant cette version sont mises
  en pause : réactive-les dans l'onglet Automatique. Elles se coupent dans tous les onglets à la fois, et après n'importe
  quel nettoyage bloqué par Instagram. Un échec est affiché au lieu de « 0 nettoyé(s) ».

## [1.0.1] — 2026-12-13

### Corrections
- **Détection du compte** : l'outil restait bloqué sur « Recherche du compte… » quand Instagram limitait la lecture du
  profil (réponse 429, fréquente sur le web). Le compte est maintenant reconnu tout de suite grâce à la session, et le @
  est cherché ensuite, sans jamais bloquer.
- Session expirée : Instagram n'est plus interrogé toutes les 4 secondes en attendant la reconnexion.

## [1.0.0] — 2026-12-11

Première version.

### Ajouts
- **Nettoyage** des commentaires et des j'aime via « Votre activité » d'Instagram (actions groupées, période appliquée
  par Instagram, du plus récent ou du plus ancien), avec **passes de vérification** et repli élément par élément si
  l'action groupée ne répond plus.
- **Messages privés** *(bêta)* : retrait de tes messages dans la conversation ouverte, comme à la main.
- **Publications** *(bêta)* : archiver ou supprimer. **Enregistrements** *(bêta)*, **abonnements** et **abonnés**
  *(bêta)*, avec « seulement ceux qui ne me suivent pas » et comptes certifiés épargnés.
- **Filtres** : texte, expression régulière, comptes à garder, uniquement certains comptes, type de publication,
  période et « plus ancien que ».
- **Aperçu** avant nettoyage, confirmation (saisie de « NETTOYER » pour les actions lourdes), **archive** exportable en
  HTML, JSON et CSV, **préréglages**, reprise d'un nettoyage interrompu.
- **Sécurité du compte** : pauses régulières, vitesse adaptative, arrêt immédiat en cas de session expirée, de
  vérification d'identité ou d'« Action bloquée ».
- **Export de données Instagram** : retrait de tous les j'aime, enregistrements et abonnements de l'export.
- **Statistiques** façon « Wrapped » calculées localement depuis l'export.
- **Règles automatiques** (6 h à 7 jours), désactivées d'elles-mêmes après un blocage.
- Interface en français et en anglais, thème qui suit Instagram, mode confidentialité, journal, notification et son.
- **Playground** : faux Instagram local pour tout tester sans compte.
