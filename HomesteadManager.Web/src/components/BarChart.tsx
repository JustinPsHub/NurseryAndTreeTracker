import { scaleBand, scaleLinear, max } from 'd3';

interface BarChartProps {
  data: { label: string; value: number }[];
  unit?: string;
  height?: number;
}

export function BarChart({ data, unit, height = 260 }: BarChartProps) {
  const width = 640;
  const margin = { top: 24, right: 24, bottom: 40, left: 48 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const x = scaleBand()
    .domain(data.map((d) => d.label))
    .range([0, innerWidth])
    .padding(0.3);

  const maxValue = max(data, (d) => d.value) ?? 0;
  const y = scaleLinear().domain([0, maxValue]).range([innerHeight, 0]).nice();
  const ticks = y.ticks(4);

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[540px]">
        <g transform={`translate(${margin.left}, ${margin.top})`}>
          {ticks.map((tick) => (
            <g key={tick} transform={`translate(0, ${y(tick)})`}>
              <line x1={0} x2={innerWidth} stroke="rgba(24,24,19,0.08)" />
              <text x={-10} y={4} textAnchor="end" className="fill-forest-700 text-[11px]">
                {tick}
              </text>
            </g>
          ))}

          {data.map((d) => (
            <g key={d.label} transform={`translate(${x(d.label)}, 0)`}>
              <rect
                y={y(d.value)}
                width={x.bandwidth()}
                height={innerHeight - y(d.value)}
                rx={8}
                className="fill-forest-700/70"
              />
              <text
                x={x.bandwidth() / 2}
                y={innerHeight + 18}
                textAnchor="middle"
                className="fill-forest-700 text-[11px]"
              >
                {d.label}
              </text>
            </g>
          ))}
        </g>
      </svg>
      {unit ? <p className="text-xs text-forest-700 mt-1">Unit: {unit}</p> : null}
    </div>
  );
}
