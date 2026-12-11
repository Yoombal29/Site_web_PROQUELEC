# TODO — PROQUELEC

## Fait récemment

- [x] Débloquer le build Tailwind (opacités arbitraires non standard).
- [x] Corriger le middleware CSP (`csp.ts` → `csp.js`) qui empêchait le serveur Node de démarrer.
- [x] Corriger le chemin d'import de `newsletter-service.js`.
- [x] Remettre la suite de tests au vert (60 fichiers, 890 tests).
- [x] Réintégrer les tests serveur et composants dans le workflow de déploiement.
- [x] Ajouter les premiers blocs sectoriels PROQUELEC au builder (Hero Électrique, Services Électriques, Contact/Devis), éditables via l'inspecteur et rendus en public.
- [x] Compléter la bibliothèque sectorielle : Conformité NF C 15-100, Réalisations/Projets, Tarifs/Forfaits et Témoignages clients (même modèle Craft.js, inspecteur complet).

## À faire

- [ ] Déployer et valider la refonte UI (accueil, header, footer, design tokens).
- [ ] Réduire la dette TypeScript : `tsc --noEmit` remonte encore de nombreuses erreurs préexistantes.
- [ ] Découper les gros bundles Vite (> 1 Mo) via `manualChunks` / imports dynamiques.
- [ ] Ajouter un test de démarrage du serveur (`createApp` + `csp`) pour éviter les régressions de résolution de modules.
- [ ] Vérifier les données CMS corrompues (accents) et corriger en base plutôt qu'avec des `replace()` côté front.
