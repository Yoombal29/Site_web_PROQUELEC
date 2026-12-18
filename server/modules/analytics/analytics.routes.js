const express = require('express');
const router = express.Router();
const { authenticateToken, validate } = require('../../core/middleware');
const {
    performanceMetricSchema,
    analyticsEventSchema,
    dateRangeSchema,
    comparisonSchema,
    scrollDepthSchema,
    clickHeatmapSchema
} = require('./analytics.validator');
const ctrl = require('./analytics.controller');

router.get('/performance-metrics', authenticateToken, ctrl.getPerformanceMetrics);
router.post('/performance-metrics', validate(performanceMetricSchema), ctrl.createPerformanceMetric);
router.post('/analytics/events', validate(analyticsEventSchema), ctrl.createAnalyticsEvent);
router.get('/analytics/summary', authenticateToken, ctrl.getSummary);
router.get('/analytics/aggregated', authenticateToken, validate(dateRangeSchema), ctrl.getAggregatedStats);
router.get('/analytics/comparison', authenticateToken, validate(comparisonSchema), ctrl.getComparisonStats);
router.get('/analytics/scroll-depth', authenticateToken, validate(scrollDepthSchema), ctrl.getScrollDepthStats);
router.get('/analytics/click-heatmap', authenticateToken, validate(clickHeatmapSchema), ctrl.getClickHeatmapStats);

module.exports = { router, basePath: '/api' };
