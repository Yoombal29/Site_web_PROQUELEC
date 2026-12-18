import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

interface PieChartProps {
  data: any[];
  height?: number;
  config?: {
    nameKey?: string;
    dataKey?: string;
    colors?: string[];
  };
}

const COLORS = ['#2376df', '#054393', '#1a73e8', '#ff6b6b', '#4ecdc4', '#93c5fd'];

export default function PieChartLazy({ data, height = 300, config }: PieChartProps) {
  const nameKey = config?.nameKey || 'title';
  const dataKey = config?.dataKey || 'engagement';
  const colors = config?.colors || COLORS;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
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
