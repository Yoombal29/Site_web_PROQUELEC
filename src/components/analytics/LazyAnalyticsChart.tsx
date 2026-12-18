import { lazy, Suspense, useRef, useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface LazyChartProps {
  chartType: 'bar' | 'line' | 'area' | 'pie' | 'donut';
  data: unknown[];
  title?: string;
  height?: number;
  className?: string;
  config?: Record<string, unknown>;
}

const BarChartLazy = lazy(() => import('./charts/BarChartLazy'));
const LineChartLazy = lazy(() => import('./charts/LineChartLazy'));
const AreaChartLazy = lazy(() => import('./charts/AreaChartLazy'));
const PieChartLazy = lazy(() => import('./charts/PieChartLazy'));
const DonutChartLazy = lazy(() => import('./charts/DonutChartLazy'));

export function LazyAnalyticsChart({
  chartType,
  data,
  title,
  height = 300,
  className,
  config,
}: LazyChartProps) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  const ChartComponent = {
    bar: BarChartLazy,
    line: LineChartLazy,
    area: AreaChartLazy,
    pie: PieChartLazy,
    donut: DonutChartLazy,
  }[chartType];

  return (
    <div ref={ref} className={className}>
      {title ? (
        <Card>
          <CardHeader>
            <CardTitle>{title}</CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<Skeleton className="w-full" style={{ height }} />}>
              {isVisible && <ChartComponent data={data} height={height} config={config} />}
            </Suspense>
          </CardContent>
        </Card>
      ) : (
        <Suspense fallback={<Skeleton className="w-full" style={{ height }} />}>
          {isVisible && <ChartComponent data={data} height={height} config={config} />}
        </Suspense>
      )}
    </div>
  );
}
