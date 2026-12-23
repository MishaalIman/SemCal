import { meta } from '../lib/categories'
import { monthCells, label, today } from '../lib/dates'
export default function MonthGrid({ month, byDate, selected, onSelect, start, end }) {
  const tilt = e => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.transform = `perspective(1400px) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 3}deg) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 3}deg)`
  }
  return (
    <section className="glass month" onPointerMove={tilt} onPointerLeave={e => (e.currentTarget.style.transform = '')}>
      <h2>{label(month, { month: 'long', year: 'numeric' })}</h2>
      <div className="grid">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <b key={d}>{d}</b>)}
        {monthCells(month).map((day, i) => {
          if (!day) return <span key={i} />
          const list = byDate[day] || []
          return (
            <button key={day} disabled={start && (day < start || day > end)} onClick={() => onSelect(day)}
              className={`day ${day === selected ? 'sel' : ''} ${day === today() ? 'now' : ''}`}
              aria-label={`${label(day, { dateStyle: 'full' })}, ${list.length} events`}>
              <em>{+day.slice(8)}</em>
              {list.slice(0, 3).map(e => <span key={e.id} className="chip" style={{ '--c': meta(e).color }} title={`${e.category}: ${e.sub}`}>{e.title}</span>)}
              {list.length > 3 && <small>+{list.length - 3}</small>}
            </button>
          )
        })}
      </div>
    </section>
  )
}
