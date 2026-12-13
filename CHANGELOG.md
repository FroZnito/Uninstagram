# Journal des versions

Toutes les évolutions notables d'Uninstagram by FroZn.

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
