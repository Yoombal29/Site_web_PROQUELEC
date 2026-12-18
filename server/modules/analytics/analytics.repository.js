const pool = require('../../core/database');

async function listPerformanceMetrics() {
    const result = await pool.query('SELECT * FROM public.performance_metrics ORDER BY created_at DESC');
    return result.rows;
}

async function createPerformanceMetric({ page_url, load_time, dom_content_loaded, first_contentful_paint, time_to_interactive, connection_type }) {
    await pool.query(
        'INSERT INTO public.performance_metrics (page_url, load_time, dom_content_loaded, first_contentful_paint, time_to_interactive, connection_type, created_at) VALUES ($1, $2, $3, $4, $5, $6, NOW())',
        [page_url, load_time, dom_content_loaded, first_contentful_paint, time_to_interactive, connection_type]
    );
}

async function createAnalyticsEvent({ event_type, page_url, device_type, country, metadata }) {
    await pool.query(
        'INSERT INTO public.analytics_events (event_type, page_url, device_type, country, metadata, created_at) VALUES ($1, $2, $3, $4, $5, NOW())',
        [event_type, page_url, device_type, country, metadata]
    );
}

async function getSummary() {
    const events = await pool.query('SELECT * FROM public.analytics_events ORDER BY created_at DESC LIMIT 1000');
    const perf = await pool.query('SELECT * FROM public.performance_metrics ORDER BY created_at DESC LIMIT 100');
    return { events: events.rows, performance: perf.rows };
}

async function getAggregatedStats({ startDate, endDate }) {
    const dateFilter = startDate && endDate
        ? `WHERE created_at >= $1 AND created_at <= $2`
        : '';
    const params = startDate && endDate ? [startDate, endDate] : [];

    // Total events count
    const totalEvents = await pool.query(
        `SELECT COUNT(*) as total FROM public.analytics_events ${dateFilter}`, params
    );

    // Events by type
    const eventsByType = await pool.query(
        `SELECT event_type, COUNT(*) as count FROM public.analytics_events ${dateFilter} GROUP BY event_type ORDER BY count DESC`, params
    );

    // Top pages by views
    const topPages = await pool.query(
        `SELECT page_url, COUNT(*) as views FROM public.analytics_events ${dateFilter} AND event_type = 'page_view' GROUP BY page_url ORDER BY views DESC LIMIT 20`, params
    );

    // Device breakdown
    const deviceStats = await pool.query(
        `SELECT device_type, COUNT(*) as count FROM public.analytics_events ${dateFilter} AND device_type IS NOT NULL GROUP BY device_type ORDER BY count DESC`, params
    );

    // Country breakdown
    const countryStats = await pool.query(
        `SELECT country, COUNT(*) as count FROM public.analytics_events ${dateFilter} AND country IS NOT NULL GROUP BY country ORDER BY count DESC LIMIT 20`, params
    );

    // Daily time series
    const dailyStats = await pool.query(
        `SELECT DATE(created_at) as date, COUNT(*) as events, COUNT(DISTINCT COALESCE(metadata->>'session_id', '')) as unique_sessions FROM public.analytics_events ${dateFilter} GROUP BY DATE(created_at) ORDER BY date ASC`, params
    );

    // Performance metrics
    const perfFilter = startDate && endDate
        ? `WHERE created_at >= $1 AND created_at <= $2`
        : '';
    const perfParams = startDate && endDate ? [startDate, endDate] : [];

    const perfMetrics = await pool.query(
        `SELECT
            AVG(load_time) as avg_load_time,
            AVG(first_contentful_paint) as avg_fcp,
            AVG(time_to_interactive) as avg_tti,
            AVG(dom_content_loaded) as avg_dcl,
            COUNT(*) as samples
         FROM public.performance_metrics ${perfFilter}`, perfParams
    );

    return {
        totalEvents: parseInt(totalEvents.rows[0]?.total || '0'),
        eventsByType: eventsByType.rows,
        topPages: topPages.rows,
        deviceStats: deviceStats.rows,
        countryStats: countryStats.rows,
        dailyStats: dailyStats.rows,
        performance: perfMetrics.rows[0] || {},
    };
}

async function getComparisonStats({ currentStart, currentEnd, previousStart, previousEnd }) {
    const current = await getAggregatedStats({ startDate: currentStart, endDate: currentEnd });
    const previous = await getAggregatedStats({ startDate: previousStart, endDate: previousEnd });

    const calculateChange = (current: number, previous: number) => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return ((current - previous) / previous) * 100;
    };

    return {
        current,
        previous,
        changes: {
            totalEvents: calculateChange(current.totalEvents, previous.totalEvents),
            uniqueSessions: calculateChange(
                current.dailyStats.reduce((sum, d) => sum + parseInt(d.unique_sessions || '0'), 0),
                previous.dailyStats.reduce((sum, d) => sum + parseInt(d.unique_sessions || '0'), 0)
            ),
            avgLoadTime: current.performance.avg_load_time && previous.performance.avg_load_time
                ? calculateChange(current.performance.avg_load_time, previous.performance.avg_load_time)
                : 0,
        }
    };
}

async function getScrollDepthStats({ startDate, endDate }) {
    const dateFilter = startDate && endDate
        ? `WHERE created_at >= $1 AND created_at <= $2 AND event_type = 'scroll_depth'`
        : `WHERE event_type = 'scroll_depth'`;
    const params = startDate && endDate ? [startDate, endDate] : [];

    const stats = await pool.query(
        `SELECT
            page_url,
            AVG((metadata->>'depth')::float) as avg_depth,
            MAX((metadata->>'depth')::float) as max_depth,
            COUNT(*) as samples
         FROM public.analytics_events ${dateFilter}
         GROUP BY page_url ORDER BY avg_depth DESC`, params
    );

    return stats.rows;
}

async function getClickHeatmapStats({ startDate, endDate, pageUrl }) {
    const dateFilter = startDate && endDate
        ? `WHERE created_at >= $1 AND created_at <= $2 AND event_type = 'click'`
        : `WHERE event_type = 'click'`;
    const params = startDate && endDate ? [startDate, endDate] : [];

    if (pageUrl) {
        params.push(pageUrl);
        const stats = await pool.query(
            `SELECT
                metadata->>'element' as element,
                metadata->>'selector' as selector,
                metadata->>'x' as x,
                metadata->>'y' as y,
                COUNT(*) as count
             FROM public.analytics_events ${dateFilter} AND page_url = $${params.length}
             GROUP BY metadata->>'element', metadata->>'selector', metadata->>'x', metadata->>'y'
             ORDER BY count DESC LIMIT 50`, params
        );
        return stats.rows;
    }

    const stats = await pool.query(
        `SELECT
            page_url,
            metadata->>'element' as element,
            COUNT(*) as count
         FROM public.analytics_events ${dateFilter}
         GROUP BY page_url, metadata->>'element'
         ORDER BY count DESC LIMIT 100`, params
    );

    return stats.rows;
}

module.exports = {
    listPerformanceMetrics, createPerformanceMetric,
    createAnalyticsEvent, getSummary,
    getAggregatedStats, getComparisonStats,
    getScrollDepthStats, getClickHeatmapStats
};
