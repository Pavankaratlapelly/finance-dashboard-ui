import { useMemo } from 'react'
import { clamp, colorPalette } from '../../utils/charts.js'
import { formatCurrency, formatPercent } from '../../utils/format.js'

function donutSlices(items, total) {
  const safeTotal = total > 0 ? total : items.reduce((acc, i) => acc + i.total, 0)
  if (!safeTotal) return []
  return items
    .filter((i) => i.total > 0)
    .map((i) => ({ ...i, share: i.total / safeTotal }))
}

export function DonutChart({ items, total }) {
  const palette = useMemo(() => colorPalette(), [])
  const slices = useMemo(
    () => donutSlices(items || [], total || 0),
    [items, total],
  )

  const size = 160
  const stroke = 14
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const arcs = useMemo(() => {
    return slices.reduce(
      (acc, s) => {
        const dash = clamp(s.share, 0, 1) * circumference
        const startOffset = acc.offset
        return {
          offset: acc.offset + dash,
          arcs: [...acc.arcs, { ...s, dash, startOffset }],
        }
      },
      { offset: 0, arcs: [] },
    ).arcs
  }, [slices, circumference])

  if (!slices.length) {
    return (
      <div className="empty">
        <strong>No spending data yet.</strong>
        <div className="sub">Add expenses to see a breakdown by category.</div>
      </div>
    )
  }

  return (
    <div className="donutRow">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width="160"
        height="160"
        role="img"
        aria-label="Spending breakdown"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={stroke}
        />
        {arcs.map((s, idx) => {
          const dashArray = `${s.dash} ${circumference - s.dash}`
          return (
            <circle
              key={s.category}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke={palette[idx % palette.length]}
              strokeWidth={stroke}
              strokeDasharray={dashArray}
              strokeDashoffset={-s.startOffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          )
        })}
        <text
          x={size / 2}
          y={size / 2 - 4}
          textAnchor="middle"
          fill="rgba(255,255,255,0.9)"
          fontSize="14"
          fontWeight="700"
        >
          {formatCurrency(total)}
        </text>
        <text
          x={size / 2}
          y={size / 2 + 14}
          textAnchor="middle"
          fill="rgba(255,255,255,0.55)"
          fontSize="11"
        >
          total spend
        </text>
      </svg>

      <div className="legend" aria-label="Legend">
        {slices.map((s, idx) => (
          <div className="legendItem" key={s.category}>
            <div className="legendLeft">
              <span
                className="swatch"
                style={{ background: palette[idx % palette.length] }}
                aria-hidden="true"
              />
              <span className="truncate" title={s.category}>
                {s.category}
              </span>
            </div>
            <span>
              {formatCurrency(s.total)} • {formatPercent(s.share)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
