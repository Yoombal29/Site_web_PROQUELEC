import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

interface PageViewStat {
  page: string;
  views: number;
}
interface DeviceStat {
  device: string;
  count: number;
}
interface CountryStat {
  country: string;
  count: number;
}
interface UserActivityStat {
  date: string;
  activeUsers: number;
}
interface AggregatedStats {
  totalEvents: number;
  eventsByType: Array<{ event_type: string; count: number }>;
  topPages: Array<{ page_url: string; views: number }>;
  deviceStats: Array<{ device_type: string; count: number }>;
  countryStats: Array<{ country: string; count: number }>;
  dailyStats: Array<{ date: string; events: number; unique_sessions: number }>;
  performance: {
    avg_load_time: number;
    avg_fcp: number;
    avg_tti: number;
    avg_dcl: number;
    samples: number;
  };
}

export interface RealAnalyticsData {
  pageViews: { page: string; views: number }[];
  blogEngagement: { title: string; views: number; comments: number }[];
  userActivity: { date: string; activeUsers: number }[];
  popularContent: { title: string; type: string; engagement: number }[];
  performanceMetrics: {
    avgLoadTime: number;
    avgFCP: number;
    avgTTI: number;
  };
  deviceStats: { device: string; count: number }[];
  countryStats: { country: string; count: number }[];
  totalEvents: number;
  eventsByType: Array<{ event_type: string; count: number }>;
  dailyStats: Array<{ date: string; events: number; uniqueSessions: number }>;
}

export interface ComparisonData {
  current: AggregatedStats;
  previous: AggregatedStats;
  changes: {
    totalEvents: number;
    uniqueSessions: number;
    avgLoadTime: number;
  };
}

export interface ScrollDepthData {
  page_url: string;
  avg_depth: number;
  max_depth: number;
  samples: number;
}

export interface ClickHeatmapData {
  element: string;
  selector: string;
  x: number;
  y: number;
  count: number;
  page_url?: string;
}

function buildQueryString(params: Record<string, string | undefined>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) searchParams.set(key, value);
  });
  return searchParams.toString();
}

function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return { Authorization: `Bearer ${token}` };
}

// Cache key factory for consistent query keys
export const analyticsKeys = {
  all: ['analytics'] as const,
  real: (startDate?: string, endDate?: string) => ['analytics', 'real', startDate, endDate] as const,
  comparison: (currentStart: string, currentEnd: string, previousStart: string, previousEnd: string) =>
    ['analytics', 'comparison', currentStart, currentEnd, previousStart, previousEnd] as const,
  scrollDepth: (startDate?: string, endDate?: string) => ['analytics', 'scroll-depth', startDate, endDate] as const,
  clickHeatmap: (startDate?: string, endDate?: string, pageUrl?: string) =>
    ['analytics', 'click-heatmap', startDate, endDate, pageUrl] as const,
};

export function useRealAnalytics(options?: { startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: analyticsKeys.real(options?.startDate, options?.endDate),
    queryFn: async (): Promise<RealAnalyticsData> => {
      const queryString = buildQueryString({
        startDate: options?.startDate,
        endDate: options?.endDate,
      });
      const res = await fetch(`/api/analytics/aggregated?${queryString}`, {
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        toast.error('Erreur lors de la récupération des analytics.');
        throw new Error('Failed to fetch analytics');
      }

      const data: AggregatedStats = await res.json();

      const pageViews = data.topPages
        .map((p) => {
          let page = '/';
          try {
            page = new URL(p.page_url).pathname;
          } catch {
            page = p.page_url || '/';
          }
          return { page, views: p.views };
        })
        .slice(0, 10);

      const userActivity = data.dailyStats.map((d) => ({
        date: d.date,
        activeUsers: d.unique_sessions,
      }));

      const popularContent = [
        ...pageViews.map((p) => ({ title: p.page, type: 'page', engagement: p.views })),
      ]
        .sort((a, b) => b.engagement - a.engagement)
        .slice(0, 10);

      return {
        pageViews,
        blogEngagement: [],
        userActivity,
        popularContent,
        performanceMetrics: {
          avgLoadTime: data.performance.avg_load_time || 0,
          avgFCP: data.performance.avg_fcp || 0,
          avgTTI: data.performance.avg_tti || 0,
        },
        deviceStats: data.deviceStats.map((d) => ({ device: d.device_type, count: d.count })),
        countryStats: data.countryStats.map((c) => ({ country: c.country, count: c.count })),
        totalEvents: data.totalEvents,
        eventsByType: data.eventsByType,
        dailyStats: data.dailyStats.map((d) => ({
          date: d.date,
          events: d.events,
          uniqueSessions: d.unique_sessions,
        })),
      };
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useAnalyticsComparison(
  currentStart: string,
  currentEnd: string,
  previousStart: string,
  previousEnd: string
) {
  return useQuery({
    queryKey: analyticsKeys.comparison(currentStart, currentEnd, previousStart, previousEnd),
    queryFn: async (): Promise<ComparisonData> => {
      const queryString = buildQueryString({
        currentStart,
        currentEnd,
        previousStart,
        previousEnd,
      });
      const res = await fetch(`/api/analytics/comparison?${queryString}`, {
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        toast.error('Erreur lors de la comparaison des analytics.');
        throw new Error('Failed to fetch comparison');
      }

      return res.json();
    },
    staleTime: 1000 * 60 * 5,
    enabled: !!(currentStart && currentEnd && previousStart && previousEnd),
  });
}

export function useScrollDepthAnalytics(options?: { startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: analyticsKeys.scrollDepth(options?.startDate, options?.endDate),
    queryFn: async (): Promise<ScrollDepthData[]> => {
      const queryString = buildQueryString({
        startDate: options?.startDate,
        endDate: options?.endDate,
      });
      const res = await fetch(`/api/analytics/scroll-depth?${queryString}`, {
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        toast.error('Erreur lors de la récupération de la profondeur de défilement.');
        throw new Error('Failed to fetch scroll depth');
      }

      return res.json();
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useClickHeatmapAnalytics(options?: { startDate?: string; endDate?: string; pageUrl?: string }) {
  return useQuery({
    queryKey: analyticsKeys.clickHeatmap(options?.startDate, options?.endDate, options?.pageUrl),
    queryFn: async (): Promise<ClickHeatmapData[]> => {
      const queryString = buildQueryString({
        startDate: options?.startDate,
        endDate: options?.endDate,
        pageUrl: options?.pageUrl,
      });
      const res = await fetch(`/api/analytics/click-heatmap?${queryString}`, {
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        toast.error('Erreur lors de la récupération de la heatmap de clics.');
        throw new Error('Failed to fetch click heatmap');
      }

      return res.json();
    },
    staleTime: 1000 * 60 * 5,
  });
}
