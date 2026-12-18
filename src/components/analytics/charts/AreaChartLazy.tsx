import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface AreaChartProps {
  data: any[];
  height?: number;
  config?: {
    categories?: string[];
    colors?: string[];
    dataKey?: string;
  };
}

export default function AreaChartLazy({ data, height = 300, config }: AreaChartProps) {
  const categories = config?.categories || ['events', 'uniqueSessions'];
  const colors = config?.colors || ['#2376df', '#10b981'];
  const dataKey = config?.dataKey || 'date';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={dataKey} tick={{ fontSize: 11 }} />
        <YAxis />
        <Tooltip />
        {categories.map((cat, idx) => (
          <Area
            key={cat}
            type="monotone"
            dataKey={cat}
            stroke={colors[idx % colors.length]}
            fill={colors[idx % colors.length]}
            fillOpacity={0.2}
            strokeWidth={2}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
