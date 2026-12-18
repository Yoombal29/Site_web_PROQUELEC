# Documentation du Module Analytics PROQUELEC

## Vue d'ensemble

Le module analytics de PROQUELEC est une plateforme complète de suivi et d'analyse du comportement utilisateur. Il fournit des métriques en temps réel, des comparaisons de périodes, du tracking de profondeur de défilement (scroll depth) et des heatmaps de clics.

## Architecture

```
src/
├── components/admin/
│   └── AdminAnalyticsPanel.tsx    # Tableau de bord principal
├── hooks/
│   ├── useAnalytics.ts            # Hook principal (tracking + lecture)
│   └── useRealAnalytics.ts        # Hooks pour endpoints agrégés
└── server/modules/analytics/
    ├── analytics.controller.js    # Contrôleurs API
    ├── analytics.repository.js    # Requêtes SQL optimisées
    ├── analytics.routes.js        # Routes Express
    └── analytics.validator.js     # Validation Zod
```

## Endpoints API Disponibles

### 1. Statistiques Agrégées (`GET /api/analytics/aggregated`)

Récupère les métriques principales sur une période donnée.

**Paramètres :**
- `startDate` (ISO string) - Date de début
- `endDate` (ISO string) - Date de fin
- `granularity` (optionnel) - `hourly` | `daily` | `weekly` | `monthly`

**Réponse :**
```json
{
  "totalEvents": 15420,
  "uniqueSessions": 3240,
  "uniqueUsers": 1890,
  "avgSessionDuration": 185.5,
  "bounceRate": 42.3,
  "pageViews": [
    { "page": "/", "views": 5420, "uniqueViews": 3100 },
    { "page": "/blog", "views": 3210, "uniqueViews": 2100 }
  ],
  "eventsByType": [
    { "event_type": "page_view", "count": 12400 },
    { "event_type": "click", "count": 2100 },
    { "event_type": "scroll", "count": 920 }
  ],
  "dailyStats": [
    { "date": "2026-12-01", "events": 450, "uniqueSessions": 120, "uniqueUsers": 85 }
  ],
  "deviceStats": [
    { "device": "desktop", "count": 1800, "percent": 55.6 },
    { "device": "mobile", "count": 1100, "percent": 34.0 },
    { "device": "tablet", "count": 340, "percent": 10.5 }
  ],
  "countryStats": [
    { "country": "SN", "count": 2100 },
    { "country": "FR", "count": 800 }
  ],
  "performanceMetrics": {
    "avgLoadTime": 1250,
    "p50LoadTime": 980,
    "p95LoadTime": 3200
  }
}
```

**Exemple d'utilisation :**
```typescript
import { useAnalytics } from '@/hooks/useAnalytics';

function MesStats() {
  const { data, isLoading } = useAnalytics({
    startDate: '2026-12-01T00:00:00Z',
    endDate: '2026-12-31T23:59:59Z',
    granularity: 'daily'
  });

  if (isLoading) return <div>Chargement...</div>;

  return (
    <div>
      <h2>Total événements : {data?.totalEvents.toLocaleString()}</h2>
      <h2>Sessions uniques : {data?.uniqueSessions.toLocaleString()}</h2>
    </div>
  );
}
```

---

### 2. Comparaison de Périodes (`GET /api/analytics/comparison`)

Compare deux périodes pour analyser les tendances.

**Paramètres :**
- `currentStart` / `currentEnd` - Période actuelle
- `previousStart` / `previousEnd` - Période de comparaison

**Réponse :**
```json
{
  "current": { "totalEvents": 15420, "uniqueSessions": 3240, "avgLoadTime": 1250 },
  "previous": { "totalEvents": 13200, "uniqueSessions": 2980, "avgLoadTime": 1380 },
  "changes": {
    "totalEvents": 16.8,      // +16.8%
    "uniqueSessions": 8.7,    // +8.7%
    "avgLoadTime": -9.4       // -9.4% (amélioration)
  }
}
```

**Exemple d'utilisation :**
```typescript
import { useAnalyticsComparison } from '@/hooks/useAnalytics';

function ComparisonView() {
  const currentStart = '2026-12-01T00:00:00Z';
  const currentEnd = '2026-12-31T23:59:59Z';
  const previousStart = '2026-11-01T00:00:00Z';
  const previousEnd = '2026-11-30T23:59:59Z';

  const { data, isLoading } = useAnalyticsComparison(
    currentStart, currentEnd, previousStart, previousEnd
  );

  if (isLoading) return <div>Chargement comparaison...</div>;

  return (
    <div className="grid grid-cols-3 gap-4">
      <MetricCard
        label="Événements"
        current={data?.current.totalEvents}
        change={data?.changes.totalEvents}
      />
      <MetricCard
        label="Sessions"
        current={data?.current.uniqueSessions}
        change={data?.changes.uniqueSessions}
      />
      <MetricCard
        label="Temps chargement"
        current={data?.current.avgLoadTime}
        change={data?.changes.avgLoadTime}
        inverted // Moins c'est mieux
      />
    </div>
  );
}
```

---

### 3. Profondeur de Défilement (`GET /api/analytics/scroll-depth`)

Analyse jusqu'où les utilisateurs défilent sur les pages.

**Paramètres :**
- `startDate` / `endDate` - Période
- `page` (optionnel) - Filtrer par page spécifique

**Réponse :**
```json
{
  "page": "/blog/mon-article",
  "scrollDepthDistribution": [
    { "depth": 25, "sessions": 450, "percentage": 100 },
    { "depth": 50, "sessions": 380, "percentage": 84.4 },
    { "depth": 75, "sessions": 290, "percentage": 64.4 },
    { "depth": 90, "sessions": 180, "percentage": 40.0 },
    { "depth": 100, "sessions": 95, "percentage": 21.1 }
  ],
  "avgScrollDepth": 58.5,
  "completionRate": 21.1
}
```

**Exemple d'utilisation :**
```typescript
import { useScrollDepthAnalytics } from '@/hooks/useAnalytics';

function ScrollDepthChart({ page }) {
  const { data, isLoading } = useScrollDepthAnalytics({
    startDate: '2026-12-01T00:00:00Z',
    endDate: '2026-12-31T23:59:59Z',
    page
  });

  if (isLoading) return <Skeleton />;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data?.scrollDepthDistribution || []}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="depth" tickFormatter={v => `${v}%`} />
        <YAxis dataKey="sessions" />
        <Tooltip formatter={(v) => [`${v} sessions`, 'Profondeur']} />
        <Bar dataKey="sessions" fill="#2376df" />
      </BarChart>
    </ResponsiveContainer>
  );
}
```

---

### 4. Heatmap de Clics (`GET /api/analytics/click-heatmap`)

Visualise les zones de clic sur une page.

**Paramètres :**
- `startDate` / `endDate` - Période
- `page` (requis) - Page à analyser
- `width` / `height` (optionnel) - Dimensions viewport pour normalisation

**Réponse :**
```json
{
  "page": "/accueil",
  "viewport": { "width": 1920, "height": 1080 },
  "clicks": [
    { "x": 150, "y": 200, "count": 45, "element": "button.cta-primary" },
    { "x": 800, "y": 450, "count": 23, "element": "a.nav-link" },
    { "x": 400, "y": 600, "count": 12, "element": "img.hero" }
  ],
  "totalClicks": 1240
}
```

**Exemple d'utilisation :**
```typescript
import { useClickHeatmapAnalytics } from '@/hooks/useAnalytics';

function ClickHeatmap({ page }) {
  const { data, isLoading } = useClickHeatmapAnalytics({
    startDate: '2026-12-01T00:00:00Z',
    endDate: '2026-12-31T23:59:59Z',
    page,
    width: 1920,
    height: 1080
  });

  if (isLoading) return <Skeleton />;

  return (
    <div className="relative" style={{ width: '100%', aspectRatio: '16/9' }}>
      <img src={`/screenshots/${page}.png`} alt="" className="w-full h-full object-cover" />
      {data?.clicks.map(click => (
        <div
          key={`${click.x}-${click.y}`}
          className="absolute rounded-full bg-red-500/60 animate-pulse"
          style={{
            left: `${(click.x / data.viewport.width) * 100}%`,
            top: `${(click.y / data.viewport.height) * 100}%`,
            width: `${Math.max(20, Math.min(80, click.count * 2))}px`,
            height: `${Math.max(20, Math.min(80, click.count * 2))}px`,
            transform: 'translate(-50%, -50%)'
          }}
          title={`${click.element}: ${click.count} clics`}
        />
      ))}
    </div>
  );
}
```

---

## Tracking Côté Client

### 1. Tracking de Base (useAnalytics)

```typescript
import { useAnalytics } from '@/hooks/useAnalytics';

function MonComposant() {
  const { trackEvent, trackPageView, trackScrollDepth, trackClick } = useAnalytics();

  // Tracker une page vue (auto au mount si non fourni)
  useEffect(() => {
    trackPageView('/ma-page', 'Titre de la page');
  }, []);

  // Tracker un événement personnalisé
  const handleButtonClick = () => {
    trackEvent('cta_click', {
      button_id: 'inscription-newsletter',
      location: 'hero-section'
    });
  };

  // Tracker la profondeur de défilement
  useEffect(() => {
    const handleScroll = () => {
      const scrollPercent = Math.round(
        (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100
      );
      trackScrollDepth(scrollPercent, '/ma-page');
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Tracker les clics avec coordonnées
  const handleClick = (e: React.MouseEvent) => {
    trackClick({
      x: e.clientX,
      y: e.clientY,
      element: e.target.tagName.toLowerCase(),
      page: window.location.pathname
    });
  };

  return <button onClick={handleButtonClick}>Cliquer</button>;
}
```

### 2. Configuration Avancée

```typescript
// Dans useAnalytics.ts - Options de configuration
const analyticsConfig = {
  // Désactiver le tracking en développement
  enabled: process.env.NODE_ENV === 'production',
  
  // Batch size pour sendBeacon
  batchSize: 10,
  
  // Intervalle de flush (ms)
  flushInterval: 5000,
  
  // Endpoint personnalisé
  endpoint: '/api/analytics/events',
  
  // Consentement RGPD
  requireConsent: true
};
```

---

## Métriques Détaillées

### Métriques de Trafic

| Métrique | Description | Utilité |
|----------|-------------|---------|
| `totalEvents` | Total événements trackés | Volume global d'activité |
| `uniqueSessions` | Sessions uniques (basé sur sessionId) | Nombre de visites |
| `uniqueUsers` | Utilisateurs uniques (basé sur userId/fingerprint) | Audience réelle |
| `pageViews` | Vues par page | Popularité du contenu |
| `avgSessionDuration` | Durée moyenne de session (secondes) | Engagement |
| `bounceRate` | Taux de rebond (%) | Qualité du trafic |

### Métriques de Performance

| Métrique | Description | Seuil Alerte |
|----------|-------------|--------------|
| `avgLoadTime` | Temps de chargement moyen (ms) | > 3000ms |
| `p50LoadTime` | Médiane (50e percentile) | > 2000ms |
| `p95LoadTime` | 95e percentile | > 5000ms |

### Métriques d'Engagement

| Métrique | Description | Interprétation |
|----------|-------------|----------------|
| `avgScrollDepth` | Profondeur moyenne de défilement (%) | > 50% = bon engagement |
| `completionRate` | Taux de lecture complète (%) | > 20% = contenu lu |
| `eventsByType` | Répartition par type d'événement | Identifier actions clés |

### Métriques Techniques

| Métrique | Description |
|----------|-------------|
| `deviceStats` | Répartition desktop/mobile/tablet |
| `countryStats` | Top pays par sessions |
| `referrerStats` | Sources de trafic |

---

## Scénarios Pratiques

### Scénario 1 : Analyser la Performance d'un Article de Blog

```typescript
function BlogPostAnalytics({ slug }) {
  const [period, setPeriod] = useState({ days: 30 });
  
  const { data: aggregated } = useAnalytics({
    startDate: subDays(new Date(), period.days).toISOString(),
    endDate: new Date().toISOString()
  });
  
  const { data: scrollDepth } = useScrollDepthAnalytics({
    startDate: subDays(new Date(), period.days).toISOString(),
    endDate: new Date().toISOString(),
    page: `/blog/${slug}`
  });
  
  const { data: heatmap } = useClickHeatmapAnalytics({
    startDate: subDays(new Date(), period.days).toISOString(),
    endDate: new Date().toISOString(),
    page: `/blog/${slug}`
  });

  // Trouver les stats de cet article
  const postStats = aggregated?.popularContent?.find(p => p.slug === slug);
  const completionRate = scrollDepth?.completionRate || 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <StatCard title="Vues" value={postStats?.views || 0} />
        <StatCard title="Taux lecture" value={`${completionRate}%`} />
        <StatCard title="Temps moyen" value={`${Math.round(postStats?.avgTime || 0)}s`} />
      </div>
      
      <ScrollDepthChart data={scrollDepth?.scrollDepthDistribution} />
      <ClickHeatmapOverlay data={heatmap?.clicks} viewport={heatmap?.viewport} />
    </div>
  );
}
```

### Scénario 2 : Comparer Performance Avant/Après Déploiement

```typescript
function DeploymentComparison({ deploymentDate }) {
  const beforeStart = subDays(new Date(deploymentDate), 14).toISOString();
  const beforeEnd = new Date(deploymentDate).toISOString();
  const afterStart = new Date(deploymentDate).toISOString();
  const afterEnd = addDays(new Date(deploymentDate), 14).toISOString();

  const { data: comparison } = useAnalyticsComparison(
    afterStart, afterEnd, beforeStart, beforeEnd
  );

  if (!comparison) return <div>Chargement...</div>;

  const metrics = [
    { key: 'totalEvents', label: 'Événements', good: 'up' },
    { key: 'uniqueSessions', label: 'Sessions', good: 'up' },
    { key: 'avgLoadTime', label: 'Temps chargement', good: 'down' },
    { key: 'bounceRate', label: 'Taux rebond', good: 'down' }
  ];

  return (
    <div className="space-y-4">
      <h3>Comparaison 14 jours avant/après déploiement</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {metrics.map(m => {
          const change = comparison.changes[m.key];
          const isGood = (change >= 0 && m.good === 'up') || (change <= 0 && m.good === 'down');
          return (
            <div key={m.key} className={`p-4 rounded-lg ${isGood ? 'bg-green-50' : 'bg-red-50'}`}>
              <p className="text-sm text-gray-600">{m.label}</p>
              <p className="text-2xl font-bold">{comparison.current[m.key].toLocaleString()}</p>
              <p className={`text-sm ${isGood ? 'text-green-600' : 'text-red-600'}`}>
                {change >= 0 ? '+' : ''}{change.toFixed(1)}%
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

### Scénario 3 : Dashboard Temps Réel pour l'Équipe

```typescript
function RealTimeDashboard() {
  // Actualisation toutes les 30 secondes
  const { data: today } = useAnalytics({
    startDate: startOfDay(new Date()).toISOString(),
    endDate: new Date().toISOString(),
    refetchInterval: 30000
  });

  const { data: comparison } = useAnalyticsComparison(
    startOfDay(new Date()).toISOString(),
    new Date().toISOString(),
    startOfDay(subDays(new Date(), 1)).toISOString(),
    endOfDay(subDays(new Date(), 1)).toISOString()
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2>Dashboard Temps Réel - Aujourd'hui</h2>
        <Badge variant={comparison?.changes.totalEvents >= 0 ? 'success' : 'destructive'}>
          vs Hier: {comparison?.changes.totalEvents >= 0 ? '+' : ''}{comparison?.changes.totalEvents?.toFixed(1)}%
        </Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <LiveMetric
          label="Visiteurs actuels"
          value={today?.activeUsers || 0}
          trend={comparison?.changes.uniqueSessions}
        />
        <LiveMetric
          label="Pages vues/min"
          value={Math.round((today?.totalEvents || 0) / 60)}
          trend={comparison?.changes.totalEvents}
        />
        <LiveMetric
          label="Temps chargement"
          value={`${Math.round((today?.performanceMetrics?.avgLoadTime || 0) / 1000)}s`}
          trend={comparison?.changes.avgLoadTime}
          inverted
        />
        <LiveMetric
          label="Taux rebond"
          value={`${(today?.bounceRate || 0).toFixed(1)}%`}
          trend={comparison?.changes.bounceRate}
          inverted
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LiveChart data={today?.dailyStats} />
        <TopPagesTable data={today?.pageViews} />
      </div>
    </div>
  );
}
```

---

## Bonnes Pratiques

### 1. Respect du RGPD
```typescript
// Toujours vérifier le consentement avant de tracker
import { useConsent } from '@/hooks/useConsent';

function TrackedComponent() {
  const { hasConsent } = useConsent('analytics');
  const { trackEvent } = useAnalytics();

  const handleAction = () => {
    if (hasConsent) {
      trackEvent('user_action', { action: 'download_whitepaper' });
    }
  };
}
```

### 2. Éviter le Sur-Tracking
```typescript
// ✅ Bon : Tracker les actions significatives
trackEvent('form_submit', { form: 'contact', success: true });

// ❌ Mauvais : Tracker chaque keystroke
input.onChange = (e) => trackEvent('keystroke', { key: e.key });
```

### 3. Utiliser sendBeacon pour la Fiabilité
```typescript
// Le hook useAnalytics utilise automatiquement navigator.sendBeacon
// pour les événements critiques (page unload, formulaires)
trackEvent('form_submit', data, { 
  priority: 'high', // Utilise sendBeacon
  retry: true 
});
```

### 4. Gestion des Erreurs
```typescript
const { trackEvent, trackPageView } = useAnalytics({
  onError: (error, event) => {
    console.error('Analytics error:', error);
    // Fallback: stocker en localStorage pour retry
    localStorage.setItem('analytics_queue', JSON.stringify([...queue, event]));
  }
});
```

---

## Dépannage

### Problème : Données manquantes
1. Vérifier que `trackPageView` est appelé au montage de la page
2. Vérifier le consentement utilisateur (RGPD)
3. Vérifier les erreurs réseau dans l'onglet Network (filtre `/analytics`)

### Problème : Temps de chargement élevé
1. Vérifier `performanceMetrics.avgLoadTime` dans l'API aggregated
2. Analyser les ressources bloquantes (scripts, CSS)
3. Considérer le lazy-loading des composants lourds

### Problème : Taux de rebond anormalement haut
1. Vérifier que `trackPageView` n'est pas appelé en double
2. Vérifier le tracking des Single Page Applications (SPA)
3. Exclure le trafic bot (user-agent, IP connues)

---

## Migration depuis l'Ancien Système

Si vous migrez depuis l'ancien système de logs simples :

| Ancien | Nouveau |
|--------|---------|
| `logEvent()` | `trackEvent()` |
| `logPageView()` | `trackPageView()` |
| Requêtes SQL manuelles | `useAnalytics()` / `useAnalyticsComparison()` |
| Calculs client-side | Agrégation serveur (plus performant) |

Le hook `useAnalytics` réexporte toutes les fonctions de l'ancien système pour compatibilité ascendante.