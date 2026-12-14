export function fmt(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return '0'
  const fixed = n.toFixed(digits)
  return fixed.replace(/\.?0+$/, '') || '0'
}

export function signed(n: number, digits = 2): string {
  const s = fmt(Math.abs(n), digits)
  return n >= 0 ? `+ ${s}` : `- ${s}`
}
