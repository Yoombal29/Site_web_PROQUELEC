const { Router } = require('express');
const router = Router();

/**
 * GET /api/analytics/summary
 *
 * Retourne un résumé consolidé des données analytiques.
 * Paramètres optionnels : startDate, endDate (ISO strings).
 * Si non fournis, utilise une période par défaut (derniers 30 jours).
 *
 * Réponse :
 * {
 *   totalEvents: number,
 *   totalViews: number,
 *   uniqueSessions: number,
 *   avgLoadTime: number,
 *   topPages: Array<{page, views}>,
 *   deviceStats: Array<{device, count}>,
 *   countryStats: Array<{country, count}>,
 *   eventsByType: Array<{event_type, count}>,
 *   dailyStats: Array<{date, events, uniqueSessions}>,
 * }
 */
router.get('/', async (req, res) => {
  try {
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;

    const queryString = buildQueryString({
      startDate,
      endDate,
    });

    // Récupérer les stats agrégées
    const aggRes = await fetch(`/api/analytics/aggregated?${queryString}`, {
      credentials: 'include',
    });

    if (!aggRes.ok) {
      return res.status(500).json({ error: 'Erreur récupération analytics' });
    }

    const aggregated = await aggRes.json();

    // Formater la réponse
    const pageViews = aggregated.topPages.map((p) => {
      let page = '/';
      try {
        page = new URL(p.page_url).pathname;
      } catch {
        page = p.page_url || '/';
      }
      return { page, views: p.views };
    });

    const userActivity = aggregated.dailyStats.map((d) => ({
      date: d.date,
      activeUsers: d.unique_sessions,
    }));

    const deviceStats = aggregated.deviceStats.map((d) => ({
      device: d.device_type,
      count: d.count,
    }));

    const countryStats = aggregated.countryStats.map((c) => ({
      country: c.country,
      count: c.count,
    }));

    const response = {
      totalEvents: aggregated.totalEvents,
      totalViews: aggregated.topPages.reduce((sum, p) => sum + p.views, 0),
      uniqueSessions: aggregated.dailyStats.reduce(
        (sum, d) => sum + d.unique_sessions,
        0
      ),
      avgLoadTime: aggregated.performance?.avg_load_time || 0,
      topPages: pageViews.slice(0, 10),
      deviceStats,
      countryStats,
      eventsByType: aggregated.eventsByType,
      dailyStats: aggregated.dailyStats.map((d) => ({
        date: d.date,
        events: d.events,
        uniqueSessions: d.unique_sessions,
      })),
    };

    res.json(response);
  } catch (error) {
    console.error('[API] Erreur summary:', error);
    res.status(500).json({ error: 'Erreur interne server' });
  }
});

/**
 * Helper : build query string from params object
 */
function buildQueryString(params) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) searchParams.set(key, value);
  });
  return searchParams.toString();
}

module.exports = router;
