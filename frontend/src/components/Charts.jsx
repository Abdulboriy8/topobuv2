export function RevenueChart({ data, maxValue }) {
  const width = 660;
  const height = 210;
  const padLeft = 46;
  const padBottom = 26;
  const chartW = width - padLeft - 10;
  const chartH = height - padBottom - 10;
  const steps = 6; // 0..maxValue in `steps` gridlines

  const xFor = (i) => padLeft + (i / (data.length - 1)) * chartW;
  const yFor = (v) => 10 + chartH - (v / maxValue) * chartH;

  const linePoints = data.map((d, i) => `${xFor(i)},${yFor(d.value)}`).join(' ');
  const areaPoints = `${padLeft},${10 + chartH} ${linePoints} ${xFor(data.length - 1)},${10 + chartH}`;

  const gridLines = Array.from({ length: steps + 1 }, (_, i) => {
    const v = (maxValue / steps) * i;
    return { v, y: yFor(v) };
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e6b95c" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#e6b95c" stopOpacity="0" />
        </linearGradient>
      </defs>

      {gridLines.map((g, i) => (
        <g key={i}>
          <line x1={padLeft} x2={width} y1={g.y} y2={g.y} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          <text x={padLeft - 10} y={g.y + 4} textAnchor="end" fontSize="10.5" fill="#6b6459">
            {g.v === 0 ? '0' : `${Math.round(g.v)}M`}
          </text>
        </g>
      ))}

      <polygon points={areaPoints} fill="url(#revFill)" />
      <polyline points={linePoints} fill="none" stroke="#e6b95c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((d, i) => (
        <circle key={i} cx={xFor(i)} cy={yFor(d.value)} r="4" fill="#0c0b09" stroke="#e6b95c" strokeWidth="2.5" />
      ))}

      {data.map((d, i) => (
        <text key={i} x={xFor(i)} y={height - 4} textAnchor="middle" fontSize="11" fill="#9b9488">
          {d.label}
        </text>
      ))}
    </svg>
  );
}

export function DonutChart({ segments, total, totalLabel }) {
  const size = 168;
  const r = 62;
  const strokeW = 26;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;

  let cumulative = 0;
  const arcs = segments.map((s) => {
    const dash = (s.pct / 100) * circumference;
    const offset = -((cumulative / 100) * circumference);
    cumulative += s.pct;
    return { ...s, dash, offset };
  });

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
      <g transform={`rotate(-90 ${cx} ${cy})`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1c1810" strokeWidth={strokeW} />
        {arcs.map((a, i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={a.color}
            strokeWidth={strokeW}
            strokeDasharray={`${a.dash} ${circumference - a.dash}`}
            strokeDashoffset={a.offset}
            strokeLinecap="butt"
          />
        ))}
      </g>
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize="20" fontWeight="700" fill="#f2ede1">
        {total}
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" fontSize="11" fill="#6b6459">
        {totalLabel}
      </text>
    </svg>
  );
}
