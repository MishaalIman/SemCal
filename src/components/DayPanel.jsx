import { useState } from 'react'
import { meta } from '../lib/categories'
import { label } from '../lib/dates'
export default function DayPanel({ date, events, onAdd, onEdit, onDelete }) {
  const [confirm, setConfirm] = useState(null)
  return (
    <aside className="glass panel" id="day">
      <h2>{label(date, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
      <button className="primary" onClick={onAdd}>Add event</button>
      {!events.length && <p className="empty">Nothing planned. Add an event to fill this day.</p>}
      {events.map(e => (
        <article key={e.id} className="event" style={{ '--c': meta(e).color }}>
          <span className="tag">{e.category}</span>
          <strong>{e.title}</strong>
          <span>{e.sub}, {e.time || 'all day'}</span>
          {e.notes && <p>{e.notes}</p>}
          <div>
            <button onClick={() => onEdit(e)}>Edit</button>
            <button onClick={() => (confirm === e.id ? onDelete(e.id) : setConfirm(e.id))}>
              {confirm === e.id ? 'Confirm delete' : 'Delete'}
            </button>
          </div>
        </article>
      ))}
    </aside>
  )
}
