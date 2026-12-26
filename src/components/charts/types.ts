export interface ChartSeries {
  key: string;
  label: string;
  color: string;
}

export interface ChartPoint {
  label: string;
  [key: string]: number | string;
}

export interface ChartProps {
  data: ChartPoint[];
  series: ChartSeries[];
  height?: number;
  className?: string;
}
