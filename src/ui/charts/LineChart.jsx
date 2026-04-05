import { useMemo } from 'react'
import { formatCurrency } from '../../utils/format.js'
import { linePath, scaleLinear } from '../../utils/charts.js'

function lastPointY({ last, min, max, height, padding }) {
  const span = max - min || 1
  const t = (last - min) / span
  return height - padding - t * (height - padding * 2)
}

export function LineChart({ series }) {
  const { path, min, max, last } = useMemo(() => {
    if (!series?.length) return { path: '', min: 0, max: 0, last: 0 }
    const values = series.map((p) => p.balance)
    const minV = Math.min(...values)
    const maxV = Math.max(...values)
    const lastV = series[series.length - 1].balance
    const width = 640
    const height = 160
    const padding = 14
    const xScale = scaleLinear(
      0,
      Math.max(1, series.length - 1),
      padding,
      width - padding,
    )
    const yScale = scaleLinear(minV, maxV, height - padding, padding)
    const pts = series.map((p, i) => ({ x: xScale(i), y: yScale(p.balance) }))
    return { path: linePath(pts), min: minV, max: maxV, last: lastV }
  }, [series])

  if (!series?.length) {
    return (
      <div className="empty">
        <strong>No data for the trend chart.</strong>
        <div className="sub">Add transactions to generate a balance series.</div>
      </div>
    )
  }

  const width = 640
  const height = 160
  const padding = 14
  const cy = lastPointY({ last, min, max, height, padding })

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height="100%"
      role="img"
      aria-label="Balance over time"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="lineFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="rgba(91,124,250,0.5)" />
          <stop offset="1" stopColor="rgba(181,76,255,0)" />
        </linearGradient>
      </defs>

      <line
        x1={padding}
        x2={width - padding}
        y1={height - padding}
        y2={height - padding}
        stroke="rgba(255,255,255,0.14)"
      />
      <line
        x1={padding}
        x2={width - padding}
        y1={padding}
        y2={padding}
        stroke="rgba(255,255,255,0.08)"
      />

      <path
        d={`${path} L ${width - padding} ${height - padding} L ${padding} ${
          height - padding
        } Z`}
        fill="url(#lineFill)"
      />
      <path d={path} fill="none" stroke="#5b7cfa" strokeWidth="3" />

      <circle
        cx={width - padding}
        cy={cy}
        r="5"
        fill="#b54cff"
        stroke="rgba(255,255,255,0.7)"
        strokeWidth="1"
      />

      <text
        x={padding}
        y={padding + 4}
        fill="rgba(255,255,255,0.65)"
        fontSize="11"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
      >
        {formatCurrency(max)}
      </text>
      <text
        x={padding}
        y={height - 6}
        fill="rgba(255,255,255,0.45)"
        fontSize="11"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
      >
        {formatCurrency(min)}
      </text>
    </svg>
  )
}
