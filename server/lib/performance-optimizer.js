/**
 * Optimiseur de performance pour PROQUELEC (version serveur).
 * - Configurations de code-splitting pour Vite/React
 * - Optimisation TanStack Query
 * - Headers de cache pour les ressources statiques
 * - Préchargement stratégique
 */

/**
 * Configure les règles de code-splitting pour Vite/React.
 */
function getCodeSplittingConfig() {
  return {
    lazyComponents: [
      '@/components/admin/AdminAnalyticsPanel',
      '@/components/analytics/LazyAnalyticsChart',
      '@/components/analytics/VirtualScrollTable',
      '@/components/forms/AdvancedSearchForm',
      '@/components/forms/ReportFilterForm',
      '@/pages/ReportsPage',
      '@/pages/SubscriptionPage',
    ],
    chunkSplitPoints: {
      ui: '@/components/ui',
      analytics: '@/components/analytics',
      forms: '@/components/forms',
    },
    prefetch: {
      routes: ['/api/analytics/summary', '/api/security/events', '/api/reports/pdf'],
      components: ['@/components/admin/AdminAnalyticsPanel'],
    },
  };
}

/**
 * Optimise les options TanStack Query pour le caching.
 */
function optimizeTanStackQuery(options = {}) {
  const defaultStaleTime = 1000 * 60 * 5;
  const defaultGcTime = 1000 * 60 * 30;
  return {
    staleTime: options.staleTime || defaultStaleTime,
    cacheTime: options.cacheTime || defaultGcTime,
    refetchOnWindowFocus: options.refetchOnWindowFocus !== false,
    refetchOnReconnect: true,
    retry: options.retry !== false,
    retryDelay: typeof options.retryDelay === 'number' ? options.retryDelay : 5000,
    retryAttempts: options.retryAttempts || 3,
  };
}

/**
 * Headers de cache optimisés pour les ressources statiques.
 */
function getCacheHeaders(type) {
  const caches = {
    js: { maxAge: 86400 * 30, immutable: true },
    css: { maxAge: 86400 * 30, immutable: true },
    images: { maxAge: 86400 * 365, priority: 'high' },
    fonts: { maxAge: 86400 * 365 },
    api: { maxAge: 0, noStore: true },
  };
  return caches[type] || { maxAge: 0 };
}

/**
 * Start performance monitoring console log.
 */
function startPerformanceMonitor() {
  const cfg = getCodeSplittingConfig();
  console.log('📊 Optimizeur de performance initialise');
  console.log('- Code-splitting configure pour', Object.keys(cfg.chunkSplitPoints).join(', '), 'chunks');
  console.log('- Strategie TanStack Query configuree');
  console.log('- Prechargement strategique active');
}

module.exports = { getCodeSplittingConfig, optimizeTanStackQuery, getCacheHeaders, startPerformanceMonitor };
