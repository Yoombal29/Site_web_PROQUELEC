/**
 * Optimiseur de performance pour PROQUELEC.
 * - Lazy-loading des composants critiques
 * - Code-splitting des chunks
 * - Mise en cache TanStack Query optimisée
 * - Préchargement stratégique des ressources
 */

const path = require('path');

/**
 * Configure les règles de code-splitting pour Vite/React.
 * Retourne les configurations d'import dynamique.
 */
function getCodeSplittingConfig() {
  return {
    // Composants à paresser (lazy-load)
    lazyComponents: [
      // Tableaux de bord et charts
      '@/components/admin/AdminAnalyticsPanel',
      '@/components/analytics/LazyAnalyticsChart',
      '@/components/analytics/VirtualScrollTable',
      
      // Modales et formulaires complexes
      '@/components/forms/AdvancedSearchForm',
      '@/components/forms/ReportFilterForm',
      
      // Pages lourdes (charge à la navigation)
      '@/pages/ReportsPage',
      '@/pages/SubscriptionPage',
    ],

    // Points de séparation de chunks (code-splitting)
    chunkSplitPoints: {
      // Regrouper les composants UI dans un chunk commun
      ui: '@/components/ui',
      
      // Regrouper les charts et analytics
      analytics: '@/components/analytics',
      
      // Regrouper les forms
      forms: '@/components/forms',
    },

    // Préchargement stratégqiue (prefetch)
    prefetch: {
      // Ces routes seront préchargées en arrière-plan
      routes: [
        '/api/analytics/summary',
        '/api/security/events',
        '/api/reports/pdf',
      ],
      
      // Composants à précharger dès l'idle
      components: [
        '@/components/admin/AdminAnalyticsPanel',
      ],
    },
  };
}

/**
 * Optimise les options TanStack Query pour le caching.
 * @param {Object} options - Options de query courantes
 * @returns {Object} Options optimisées
 */
function optimizeTanStackQuery(options = {}) {
  const defaultStaleTime = 1000 * 60 * 5; // 5 minutes
  const defaultGcTime = 1000 * 60 * 30; // 30 minutes

  return {
    staleTime: options.staleTime || defaultStaleTime,
    cacheTime: options.cacheTime || defaultGcTime,
    refetchOnWindowFocus: options.refetchOnWindowFocus !== false,
    refetchOnReconnect: true,
    refetchInterval: options.refetchInterval,
    refetchIntervalInBackground: options.refetchIntervalInBackground,
    retry: options.retry !== false, // retry par défaut
    retryDelay: typeof options.retryDelay === 'number' ? options.retryDelay : 5000,
    // Retry maximal
    retryAttempts: options.retryAttempts || 3,
  };
}

/**
 * Génère un pattern d'import dynamique pour Vite.
 * @param {string} componentPath - Chemin du composant
 * @returns {string} Code d'import dynamique
 */
function getDynamicImport(componentPath) {
  return `import(${JSON.stringify(componentPath)}
    .then(mod => mod.default || mod)
    .catch(() => null))`;
}

/**
 * Obtient les en-têtes de cache optimisés pour les ressources statiques.
 * @param {string} type - Type de resource (js, css, image, font)
 * @returns {Object} En-têtes de cache
 */
function getCacheHeaders(type) {
  const caches = {
    js: {
      maxAge: 86400 * 30, // 30 jours
      immutable: true,
    },
    css: {
      maxAge: 86400 * 30,
      immutable: true,
    },
    images: {
      maxAge: 86400 * 365, // 1 an
      priority: 'high',
    },
    fonts: {
      maxAge: 86400 * 365,
      style: 'font-display',
    },
    api: {
      maxAge: 0, // Pas de cache pour les APIs
      noStore: true,
    },
  };

  return caches[type] || { maxAge: 0 };
}

/**
 * Précharge les ressources critiques pendant l'inactivité.
 * À appeler dans useEffect ou un hook de débounce.
 * @param {Array} resources - Tableau d'objets { url, onload, onerror }
 */
function preloadCriticalResources(resources = []) {
  resources.forEach((resource) => {
    if (!resource.url) return;

    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = resource.as || 'script';
    link.href = resource.url;
    if (resource.onload) link.addEventListener('load', resource.onload);
    if (resource.onerror) link.addEventListener('error', resource.onerror);
    document.head.appendChild(link);
  });
}

module.exports = {
  getCodeSplittingConfig,
  optimizeTanStackQuery,
  getDynamicImport,
  getCacheHeaders,
  preloadCriticalResources,
};

/**
 * Points d'entrée pour le monitoring de performance.
 * À appeler au démarrage de l'application.
 */
function startPerformanceMonitor() {
  console.log('📊 Optimizeur de performance initialisé');
  console.log('- Code-splitting configuré pour', 
    Object.keys(getCodeSplittingConfig().chunkSplitPoints).join(', '), 'chunks');
  console.log('- Strategy TanStack Query configurée');
  console.log('- Préchargement stratégique activé');
}

module.exports = { 
  ...module.exports, 
  startPerformanceMonitor 
};
