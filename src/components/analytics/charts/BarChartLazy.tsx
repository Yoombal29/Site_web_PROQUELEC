import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface BarChartProps {
  data: any[];
  height?: number;
  config?: {
    layout?: 'horizontal' | 'vertical';
    dataKey?: string;
    categoryKey?: string;
    color?: string;
  };
}

export default function BarChartLazy({ data, height = 300, config }: BarChartProps) {
  const layout = config?.layout || 'horizontal';
  const dataKey = config?.dataKey || 'views';
  const categoryKey = config?.categoryKey || 'page';
  const color = config?.color || '#2376df';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout={layout}>
        <CartesianGrid strokeDasharray="3 3" />
        {layout === 'vertical' ? (
          <>
            <XAxis type="number" />
            <YAxis dataKey={categoryKey} type="category" width={150} tick={{ fontSize: 11 }} />
          </>
        ) : (
          <>
            <XAxis dataKey={categoryKey} tick={{ fontSize: 11 }} />
            <YAxis type="number" />
          </>
        )}
        <Tooltip />
        <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
