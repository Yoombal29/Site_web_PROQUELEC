import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

interface DonutChartProps {
  data: any[];
  height?: number;
  config?: {
    nameKey?: string;
    dataKey?: string;
    colors?: string[];
  };
}

const COLORS = ['#2376df', '#054393', '#1a73e8', '#ff6b6b', '#4ecdc4', '#93c5fd'];

export default function DonutChartLazy({ data, height = 300, config }: DonutChartProps) {
  const nameKey = config?.nameKey || 'type';
  const dataKey = config?.dataKey || 'count';
  const colors = config?.colors || COLORS;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={80}
          dataKey={dataKey}
          nameKey={nameKey}
          label
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}
