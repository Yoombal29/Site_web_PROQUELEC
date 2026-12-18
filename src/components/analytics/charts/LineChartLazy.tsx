import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface LineChartProps {
  data: any[];
  height?: number;
  config?: {
    dataKey?: string;
    categoryKey?: string;
    color?: string;
  };
}

export default function LineChartLazy({ data, height = 300, config }: LineChartProps) {
  const dataKey = config?.dataKey || 'views';
  const categoryKey = config?.categoryKey || 'date';
  const color = config?.color || '#2376df';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={categoryKey} tick={{ fontSize: 11 }} />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );
}
