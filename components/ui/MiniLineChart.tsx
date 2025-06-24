import React from 'react';

interface MiniLineChartProps {
  data: number[];
  width?: number;
  height?: number;
  positiveColor?: string;
  negativeColor?: string;
  baseline?: number; // 0 (top) to 1 (bottom), default 0
}

export default function MiniLineChart({
  data,
  width = 80,
  height = 32,
  positiveColor = '#10B981',
  negativeColor = '#EF4444',
  baseline = 0,
}: MiniLineChartProps) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const isUp = data[data.length - 1] >= data[0];
  const color = isUp ? positiveColor : negativeColor;

  // Calculate baseline shift (0 = top, 1 = bottom)
  // The first point will be at y = baseline * height
  // All other points are shifted relative to the first point
  const first = data[0];
  const normalized = data.map(v => v - first);
  const maxAbs = Math.max(Math.abs(Math.max(...normalized)), Math.abs(Math.min(...normalized)), 1e-6);
  // Use 80% of chart height for the full range, leave 10% padding top/bottom
  const chartHeight = height * 0.8;
  const yPadding = height * 0.1;
  const baselineY = yPadding + (height - 2 * yPadding) * baseline;

  const points = normalized.map((v, i) => {
    const x = (i / (data.length - 1)) * (width - 2) + 1;
    // y = baselineY - (v / maxAbs) * (chartHeight / 2)
    // If up, positive v goes up; if down, positive v goes down
    const y = baselineY - (v / maxAbs) * (chartHeight / 2);
    return `${x},${y}`;
  }).join(' ');

  // Area fill points (close polygon at bottom)
  const areaPoints = [
    ...normalized.map((v, i) => {
      const x = (i / (data.length - 1)) * (width - 2) + 1;
      const y = baselineY - (v / maxAbs) * (chartHeight / 2);
      return `${x},${y}`;
    }),
    `${width - 1},${height - 1}`,
    `1,${height - 1}`,
  ].join(' ');

  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {/* Area fill */}
      <polyline
        fill={isUp ? `${positiveColor}22` : `${negativeColor}22`}
        stroke="none"
        points={areaPoints}
      />
      {/* Line */}
      <polyline
        fill="none"
        stroke={color}
        strokeWidth={2}
        points={points}
      />
    </svg>
  );
}
