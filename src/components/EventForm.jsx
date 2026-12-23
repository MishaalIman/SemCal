import { CATS } from '../lib/categories'
import { useState, useEffect } from 'react'
export default function EventForm({ initial, onSave, onClose }) {
  const [f, setF] = useState(initial)
  const bind = k => ({ value: f[k], onChange: e => setF({ ...f, [k]: e.target.value }) })
  useEffect(() => {
    const esc = e => e.key === 'Escape' && onClose()
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc)
  }, [onClose])
  const submit = e => { e.preventDefault(); if (f.title.trim()) onSave({ ...f, title: f.title.trim() }) }
  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form className="glass modal" onSubmit={submit} role="dialog" aria-modal="true">
        <h2>{initial.title ? 'Edit event' : 'New event'}</h2>
        <label>Title<input {...bind('title')} required pattern=".*\S.*" autoFocus /></label>
        <label>Date<input type="date" {...bind('date')} required /></label>
        <label>Time (blank for all day)<input type="time" {...bind('time')} /></label>
        <fieldset><legend>Category</legend>
          {Object.entries(CATS).map(([name, c]) => (
            <button type="button" key={name} className="pill" style={{ '--c': c.color }} aria-pressed={f.category === name}
              onClick={() => setF({ ...f, category: name, sub: Object.keys(c.subs)[0] })}>{name}</button>
          ))}
        </fieldset>
        <fieldset><legend>Type</legend>
          {Object.entries(CATS[f.category].subs).map(([name]) => (
            <button type="button" key={name} className="pill" style={{ '--c': CATS[f.category].color }} aria-pressed={f.sub === name}
              onClick={() => setF({ ...f, sub: name })}>{name}</button>
          ))}
        </fieldset>
        <label>Notes (optional)<textarea rows="3" {...bind('notes')} /></label>
        <div className="row"><button type="button" onClick={onClose}>Cancel</button><button className="primary">Save event</button></div>
      </form>
    </div>
  )
}
