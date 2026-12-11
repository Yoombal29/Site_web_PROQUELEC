# TODO — PROQUELEC

## Fait récemment

- [x] Débloquer le build Tailwind (opacités arbitraires non standard).
- [x] Corriger le middleware CSP (`csp.ts` → `csp.js`) qui empêchait le serveur Node de démarrer.
- [x] Corriger le chemin d'import de `newsletter-service.js`.
- [x] Remettre la suite de tests au vert (60 fichiers, 890 tests).
- [x] Réintégrer les tests serveur et composants dans le workflow de déploiement.
- [x] Ajouter les premiers blocs sectoriels PROQUELEC au builder (Hero Électrique, Services Électriques, Contact/Devis), éditables via l'inspecteur et rendus en public.
- [x] Compléter la bibliothèque sectorielle : Conformité NF C 15-100, Réalisations/Projets, Tarifs/Forfaits et Témoignages clients (même modèle Craft.js, inspecteur complet).
- [x] Ajouter les moteurs d'export React/HTML/WordPress/JSON, d'audit WCAG et de génération de contenu sectoriel (`src/lib/builder`).
- [x] Intégrer les blocs tiers Google Maps, Calendly, Stripe et réseaux sociaux, ainsi que les intégrations dans la palette.
- [x] Ajouter les templates sectoriels santé, immobilier, éducation, e-commerce et restaurant.
- [x] Brancher les dialogues export multi-format, assistant de contenu IA, mode code-first JSON (Monaco + aperçu) et audit d'accessibilité dans la toolbar God.
- [x] Étendre le thème global : mode clair/sombre, palettes de marque, accents et propagation au canvas et aux pages publiques.
- [x] Compléter les animations (révélation au scroll Framer Motion, effets au clic) et ajouter les gestes mobiles (pinch-zoom, swipe de viewport, mode mobile-first).
- [x] Renforcer l'accessibilité : focus visible, respect de `prefers-reduced-motion` et correction automatique des contrastes.

## À faire

- [ ] Déployer et valider la refonte UI (accueil, header, footer, design tokens).
- [ ] Réduire la dette TypeScript : `tsc --noEmit` remonte encore de nombreuses erreurs préexistantes.
- [ ] Découper les gros bundles Vite (> 1 Mo) via `manualChunks` / imports dynamiques.
- [ ] Ajouter un test de démarrage du serveur (`createApp` + `csp`) pour éviter les régressions de résolution de modules.
- [ ] Vérifier les données CMS corrompues (accents) et corriger en base plutôt qu'avec des `replace()` côté front.
