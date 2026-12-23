import { useState } from 'react'
import { CATS, UNI } from '../lib/categories'
const toRow = ([name, c], old = name) => ({ old, name, icon: c.icon, color: c.color, types: Object.keys(c.subs).join(', '), subs: c.subs })
export default function CategoryEditor({ onSave, onClose }) {
  const [rows, setRows] = useState(() => Object.entries(CATS).map(x => toRow(x)))
  const [error, setError] = useState('')
  const set = (i, k, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)))
  const save = e => {
    e.preventDefault()
    const names = rows.map(r => r.name.trim().toLowerCase())
    if (names.some(n => !n) || new Set(names).size < names.length) return setError('Give every category a different name.')
    const cats = Object.fromEntries(rows.map(r => {
      const types = r.types.split(',').map(t => t.trim()).filter(Boolean)
      const subs = Object.fromEntries((types.length ? types : ['General']).map(t => [t, r.subs[t] || '🔹']))
      return [r.name.trim(), { color: r.color, icon: r.icon, hint: '', subs }]
    }))
    const moves = Object.fromEntries(Object.keys(CATS).map(old => [old, rows.find(r => r.old === old)?.name.trim() || 'Other']))
    onSave(cats, moves)
  }
  return (
    <div className="overlay">
      <form className="glass modal" onSubmit={save} role="dialog" aria-modal="true">
        <h2>Edit categories</h2>
        <p className="empty">Deleting a category moves its events to Other.</p>
        {rows.map((r, i) => (
          <fieldset key={i} className="cat">
            <input aria-label="Name" className="grow" value={r.name} disabled={r.old === 'Other'} onChange={e => set(i, 'name', e.target.value)} />
            <input aria-label="Color" className="tiny" type="color" value={r.color} onChange={e => set(i, 'color', e.target.value)} />
            {r.old !== 'Other' && <button type="button" aria-label={`Delete ${r.name}`} onClick={() => setRows(rows.filter((_, j) => j !== i))}>✕</button>}
            <input aria-label="Types, separated by commas" value={r.types} onChange={e => set(i, 'types', e.target.value)} />
          </fieldset>
        ))}
        <button type="button" onClick={() => setRows([...rows, { name: '', icon: '⭐', color: '#7ee8fa', types: 'Task', subs: {} }])}>Add category</button>
        <button type="button" onClick={() => setRows([...rows, ...Object.entries(UNI).filter(([n]) => !rows.some(r => r.name === n)).map(x => toRow(x, null))])}>Add university set (FYP, exams)</button>
        {error && <p role="alert">{error}</p>}
        <div className="row"><button type="button" onClick={onClose}>Cancel</button><button className="primary">Save categories</button></div>
      </form>
    </div>
  )
}
