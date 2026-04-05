export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

export function scaleLinear(domainMin, domainMax, rangeMin, rangeMax) {
  const span = domainMax - domainMin || 1
  const t = (value) => (value - domainMin) / span
  return (value) => rangeMin + t(value) * (rangeMax - rangeMin)
}

export function linePath(points) {
  if (!points.length) return ''
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ')
}

export function colorPalette() {
  return [
    '#5b7cfa',
    '#b54cff',
    '#22c55e',
    '#f97316',
    '#06b6d4',
    '#eab308',
    '#f43f5e',
    '#a3e635',
    '#818cf8',
  ]
}
