const pad = n => String(n).padStart(2, '0')
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parse = s => { const [y, m, d = 1] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const today = () => iso(new Date())
export const shiftMonth = (ym, n) => { const d = parse(ym); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7) }
export const label = (s, o) => parse(s).toLocaleDateString('en-GB', o)
// Monday-first cells; null pads the start and end
export function monthCells(ym) {
  const first = parse(ym), lead = (first.getDay() + 6) % 7
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  return Array.from({ length: Math.ceil((lead + days) / 7) * 7 }, (_, i) =>
    i < lead || i >= lead + days ? null : `${ym}-${pad(i - lead + 1)}`)
}
export function monthsBetween(a, b) {
  const out = []
  for (let m = a.slice(0, 7); m <= b.slice(0, 7) && out.length < 60; m = shiftMonth(m, 1)) out.push(m)
  return out
}
