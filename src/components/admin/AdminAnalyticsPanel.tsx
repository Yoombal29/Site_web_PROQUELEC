import { useState } from 'react';
import { useSecurityEvents } from "@/hooks/useSecurityEvents";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LazyAnalyticsChart } from "@/components/analytics/LazyAnalyticsChart";
import { VirtualTable, type Column } from "@/components/analytics/VirtualScrollTable";
import { useAnalytics, useAnalyticsComparison, useScrollDepthAnalytics, useClickHeatmapAnalytics } from "@/hooks/useAnalytics";
import { Eye, Users, FileText, TrendingUp, Calendar, RefreshCw, ChevronLeft, ChevronRight, BarChart2, MousePointer2, Download, Filter } from "lucide-react";
import { format, subDays, startOfDay, endOfDay, addDays } from 'date-fns';
import { fr } from 'date-fns/locale';

const COLORS = ['#2376df', '#054393', '#1a73e8', '#ff6b6b', '#4ecdc4'];
const SECONDARY_COLORS = ['#60a5fa', '#93c5fd', '#bfdbfe', '#fca5a5', '#5eead4'];

type TabType = 'overview' | 'scroll-depth' | 'click-heatmap';

export default function AdminAnalyticsPanel() {
  const [dateRange, setDateRange] = useState<{ start: Date; end: Date }>({
    start: startOfDay(subDays(new Date(), 29)),
    end: endOfDay(new Date()),
  });
  const [compareEnabled, setCompareEnabled] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const { data: analytics, isLoading } = useAnalytics({
    startDate: dateRange.start.toISOString(),
    endDate: dateRange.end.toISOString(),
  });

  const { data: scrollDepthData, isLoading: scrollDepthLoading } = useScrollDepthAnalytics({
    startDate: dateRange.start.toISOString(),
    endDate: dateRange.end.toISOString(),
  });

  const { data: clickHeatmapData, isLoading: clickHeatmapLoading } = useClickHeatmapAnalytics({
    startDate: dateRange.start.toISOString(),
    endDate: dateRange.end.toISOString(),
  });

  const { data: securityEvents, isLoading: securityLoading } = useSecurityEvents();

  // Comparison period: previous period of same length
  const periodLength = Math.ceil((dateRange.end.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24));
  const previousEnd = subDays(dateRange.start, 1);
  const previousStart = subDays(previousEnd, periodLength - 1);

  const { data: comparison, isLoading: comparisonLoading } = useAnalyticsComparison(
    dateRange.start.toISOString(),
    dateRange.end.toISOString(),
    previousStart.toISOString(),
    previousEnd.toISOString()
  );

  if (isLoading) return <div className="flex items-center justify-center h-64">Chargement des analytics...</div>;
  if (!analytics) return <div className="text-red-500">Erreur de chargement des données</div>;

  const totalViews = analytics.pageViews.reduce((sum: number, page: { views: number }) => sum + page.views, 0);
  const totalUsers = analytics.userActivity.reduce((sum: number, d: { activeUsers: number }) => sum + d.activeUsers, 0);
  const totalContent = analytics.popularContent.length;
  const totalEvents = analytics.totalEvents || 0;
  const avgEventsPerDay = analytics.dailyStats?.length
    ? Math.round(analytics.dailyStats.reduce((sum: number, d: { events: number }) => sum + d.events, 0) / analytics.dailyStats.length)
    : 0;

  const viewsChange = comparison?.changes.totalEvents ?? 0;
  const usersChange = comparison?.changes.uniqueSessions ?? 0;
  const loadTimeChange = comparison?.changes.avgLoadTime ?? 0;

  const formatDateRange = (start: Date, end: Date) => {
    return `${format(start, 'dd MMM', { locale: fr })} - ${format(end, 'dd MMM yyyy', { locale: fr })}`;
  };

  const shiftDateRange = (direction: 'prev' | 'next') => {
    const daysDiff = Math.ceil((dateRange.end.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    const shift = direction === 'prev' ? -daysDiff : daysDiff;
    setDateRange({
      start: addDays(dateRange.start, shift),
      end: addDays(dateRange.end, shift),
    });
  };

  const quickRanges = [
    { label: '7 jours', days: 7 },
    { label: '30 jours', days: 30 },
    { label: '90 jours', days: 90 },
    { label: 'Cette année', days: 365 },
  ];

  const handleQuickRange = (days: number) => {
    setDateRange({
      start: startOfDay(subDays(new Date(), days - 1)),
      end: endOfDay(new Date()),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header with date range picker */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-semibold">Analytics & Statistiques</h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Quick range buttons */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 hidden sm:flex">
            {quickRanges.map(({ label, days }) => (
              <button
                key={days}
                onClick={() => handleQuickRange(days)}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                  (dateRange.end.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24) + 1 === days
                    ? 'bg-white text-blue-600 font-medium shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Date range display */}
          <div className="flex items-center gap-2 bg-white border rounded-lg px-4 py-2 shadow-sm">
            <Calendar className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-900">{formatDateRange(dateRange.start, dateRange.end)}</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => shiftDateRange('prev')}
                className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                aria-label="Période précédente"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => shiftDateRange('next')}
                className="p-1.5 rounded hover:bg-gray-100 transition-colors"
                aria-label="Période suivante"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Compare toggle */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={compareEnabled}
              onChange={(e) => setCompareEnabled(e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Comparer</span>
          </label>

          <button
            onClick={() => handleQuickRange(30)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Actualiser
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'overview'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <TrendingUp className="h-4 w-4 inline mr-1" />
          Vue d'ensemble
        </button>
        <button
          onClick={() => setActiveTab('scroll-depth')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'scroll-depth'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <BarChart2 className="h-4 w-4 inline mr-1" />
          Profondeur scroll
        </button>
        <button
          onClick={() => setActiveTab('click-heatmap')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'click-heatmap'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <MousePointer2 className="h-4 w-4 inline mr-1" />
          Heatmap clics
        </button>
      </div>

      {/* Summary cards with comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <SummaryCard
          title="Vues totales"
          value={totalViews.toLocaleString()}
          change={viewsChange}
          icon={<Eye className="h-5 w-5" />}
          iconColor="text-blue-600"
          bgColor="bg-blue-50"
        />
        <SummaryCard
          title="Événements total"
          value={totalEvents.toLocaleString()}
          change={viewsChange}
          icon={<TrendingUp className="h-5 w-5" />}
          iconColor="text-purple-600"
          bgColor="bg-purple-50"
        />
        <SummaryCard
          title="Sessions uniques"
          value={analytics.dailyStats?.reduce((sum: number, d: { uniqueSessions: number }) => sum + d.uniqueSessions, 0).toLocaleString() || '0'}
          change={usersChange}
          icon={<Users className="h-5 w-5" />}
          iconColor="text-green-600"
          bgColor="bg-green-50"
        />
        <SummaryCard
          title="Événements/jour"
          value={avgEventsPerDay.toLocaleString()}
          icon={<Calendar className="h-5 w-5" />}
          iconColor="text-amber-600"
          bgColor="bg-amber-50"
        />
        <SummaryCard
          title="Temps chargement"
          value={`${Math.round((analytics.performanceMetrics?.avgLoadTime || 0) / 1000)}s`}
          change={loadTimeChange}
          changeInverted={true}
          icon={<TrendingUp className="h-5 w-5" />}
          iconColor="text-red-600"
          bgColor="bg-red-50"
        />
      </div>

      {compareEnabled && comparison && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Comparaison avec la période précédente ({formatDateRange(previousStart, previousEnd)})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex justify-between">
              <span className="text-blue-700">Événements totaux</span>
              <span className={`font-medium ${comparison.changes.totalEvents >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {comparison.changes.totalEvents >= 0 ? '+' : ''}{comparison.changes.totalEvents.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-700">Sessions uniques</span>
              <span className={`font-medium ${comparison.changes.uniqueSessions >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {comparison.changes.uniqueSessions >= 0 ? '+' : ''}{comparison.changes.uniqueSessions.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-700">Temps de chargement</span>
              <span className={`font-medium ${comparison.changes.avgLoadTime <= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {comparison.changes.avgLoadTime >= 0 ? '+' : ''}{comparison.changes.avgLoadTime.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Security alerts */}
      {(securityEvents || []).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Événements de sécurité</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(securityEvents || []).slice(-10).map((event) => (
                <div
                  key={event.id}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm border ${
                    event.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                  }`}
                >
                  <div>
                    <span className="font-medium">{event.action}</span>
                    <span className="text-gray-500">
                      {' '}
                      {event.user ? `(${event.user})` : ''} - {event.ip}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">{new Date(event.timestamp).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <LazyAnalyticsChart
            chartType="bar"
            data={analytics.pageViews}
            title="Vues par page (Top 10)"
            config={{ layout: 'vertical', dataKey: 'views', categoryKey: 'page', color: '#2376df' }}
          />

          <LazyAnalyticsChart
            chartType="area"
            data={analytics.dailyStats || []}
            title="Évolution quotidienne"
            config={{ categories: ['events', 'uniqueSessions'], colors: ['#2376df', '#10b981'], dataKey: 'date' }}
          />

          <LazyAnalyticsChart
            chartType="pie"
            data={analytics.eventsByType || []}
            title="Répartition par type d'événement"
            config={{ nameKey: 'event_type', dataKey: 'count', colors: COLORS }}
          />

          <LazyAnalyticsChart
            chartType="pie"
            data={analytics.popularContent}
            title="Contenu populaire"
            config={{ nameKey: 'title', dataKey: 'engagement', colors: COLORS }}
          />

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Appareils et Pays</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-3">Types d'appareils</h4>
                  <LazyAnalyticsChart
                    chartType="donut"
                    data={analytics.deviceStats || []}
                    height={200}
                    config={{ nameKey: 'device', dataKey: 'count', colors: SECONDARY_COLORS }}
                  />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-3">Top 5 Pays</h4>
                  <LazyAnalyticsChart
                    chartType="bar"
                    data={analytics.countryStats?.slice(0, 5) || []}
                    height={200}
                    config={{ layout: 'vertical', dataKey: 'count', categoryKey: 'country', color: '#2376df' }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'scroll-depth' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Profondeur de défilement par page</CardTitle>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-500">
                {scrollDepthData?.length || 0} pages suivies
              </span>
            </div>
          </CardHeader>
          <CardContent>
            {scrollDepthLoading ? (
              <div className="flex items-center justify-center h-64">Chargement...</div>
            ) : scrollDepthData && scrollDepthData.length > 0 ? (
              <VirtualTable
                data={scrollDepthData}
                columns={[
                  { key: 'page_url', header: 'Page', width: '2fr', render: (d) => <span className="font-mono text-sm truncate block max-w-xs">{d.page_url}</span> },
                  { key: 'avg_depth', header: 'Prof. moyenne', width: '1fr', align: 'center', render: (d) => `${Math.round(d.avg_depth)}%` },
                  { key: 'max_depth', header: 'Prof. max', width: '1fr', align: 'center', render: (d) => `${Math.round(d.max_depth)}%` },
                  { key: 'samples', header: 'Échantillons', width: '1fr', align: 'center', render: (d) => d.samples.toLocaleString() },
                ]}
                containerHeight={400}
              />
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                Aucune donnée de profondeur de défilement pour cette période
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'click-heatmap' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Heatmap des clics</CardTitle>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-500">
                {clickHeatmapData?.length || 0} éléments cliqués
              </span>
            </div>
          </CardHeader>
          <CardContent>
            {clickHeatmapLoading ? (
              <div className="flex items-center justify-center h-64">Chargement...</div>
            ) : clickHeatmapData && clickHeatmapData.length > 0 ? (
              <VirtualTable
                data={clickHeatmapData}
                columns={[
                  { key: 'page_url', header: 'Page', width: '2fr', render: (d) => <span className="font-mono text-sm truncate block max-w-xs">{d.page_url || 'Toutes les pages'}</span> },
                  { key: 'element', header: 'Élément', width: '1.5fr', render: (d) => <span className="font-mono text-sm truncate block max-w-md">{d.element}</span> },
                  { key: 'selector', header: 'Sélecteur', width: '1.5fr', render: (d) => <span className="font-mono text-xs truncate block max-w-md text-gray-500">{d.selector}</span> },
                  { key: 'count', header: 'Clics', width: '1fr', align: 'center', render: (d) => d.count.toLocaleString() },
                  { key: 'x', header: 'X', width: '0.5fr', align: 'center', render: (d) => d.x },
                  { key: 'y', header: 'Y', width: '0.5fr', align: 'center', render: (d) => d.y },
                ]}
                containerHeight={400}
              />
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                Aucune donnée de heatmap pour cette période
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface SummaryCardProps {
  title: string;
  value: string;
  change?: number;
  changeInverted?: boolean;
  icon: React.ReactNode;
  iconColor: string;
  bgColor: string;
}

function SummaryCard({ title, value, change, changeInverted, icon, iconColor, bgColor }: SummaryCardProps) {
  const isPositive = change !== undefined && change >= 0;
  const displayChange = change !== undefined ? (isPositive ? `+${change.toFixed(1)}%` : `${change.toFixed(1)}%`) : null;
  const changeColor = change !== undefined
    ? ((isPositive !== changeInverted) ? 'text-green-600' : 'text-red-600')
    : 'text-gray-400';

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className={`${bgColor} ${iconColor} w-10 h-10 rounded-xl flex items-center justify-center`}>
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-gray-900">{value}</div>
        {displayChange && (
          <p className={`text-xs font-medium ${changeColor} flex items-center gap-1`}>
            {(isPositive !== changeInverted) ? '↑' : '↓'} {displayChange} vs période précédente
          </p>
        )}
      </CardContent>
    </Card>
  );
}