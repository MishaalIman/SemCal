import { useState, useEffect, useCallback, useMemo } from 'react'
import CategoryEditor from './components/CategoryEditor'
import { CATS, DEFAULTS, UNI, applyCats, calm, meta } from './lib/categories'
import { repository as repo } from './lib/repository'
import { today, shiftMonth, monthsBetween } from './lib/dates'
import MonthGrid from './components/MonthGrid'
import DayPanel from './components/DayPanel'
import EventForm from './components/EventForm'

export default function App() {
  const [events, setEvents] = useState([])
  const [s, setS] = useState(null)
  const [form, setForm] = useState(null)
  const [toast, setToast] = useState('')
  const [hidden, setHidden] = useState([])
  const [editing, setEditing] = useState(false)
  const close = useCallback(() => setForm(null), [])
  const fail = () => setToast('Could not access browser storage. Check that it is enabled and not full.')

  useEffect(() => {
    const defaults = { month: today().slice(0, 7), selected: today(), mode: 'month', start: today(), end: today() }
    Promise.all([repo.listEvents(), repo.getSettings()])
      .then(([e, saved]) => { setEvents(e); const cats = { ...(saved.cats || DEFAULTS) }
        e.forEach(x => { if (!cats[x.category] && UNI[x.category]) cats[x.category] = UNI[x.category] })
        setS({ ...defaults, ...saved, cats: calm(cats) }) })
      .catch(() => { setS(defaults); fail() })
  }, [])
  useEffect(() => { if (s) repo.saveSettings(s).catch(fail) }, [s])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3000); return () => clearTimeout(t) }, [toast])

  const sorted = useMemo(() => [...events].sort((a, b) => a.time.localeCompare(b.time)), [events])
  const byDate = useMemo(() => sorted.reduce((map, e) => {
    if (!hidden.includes(e.category)) (map[e.date] ||= []).push(e)
    return map
  }, {}), [sorted, hidden])

  if (!s) return null
  applyCats(s.cats || DEFAULTS)
  const saveCats = (cats, moves) => {
    setEditing(false); setHidden([]); applyCats(cats); set({ cats })
    change(async () => {
      for (const e of events) {
        const to = moves[e.category] || 'Other'
        if (to !== e.category) await repo.saveEvent({ ...e, category: to, sub: cats[to].subs[e.sub] ? e.sub : Object.keys(cats[to].subs)[0] })
      }
    }, 'Categories saved')
  }
  const upcoming = Object.keys(byDate).filter(d => d >= today()).sort().flatMap(d => byDate[d]).slice(0, 4)
  const daysLeft = d => Math.round((Date.parse(d) - Date.parse(today())) / 864e5)
  const set = patch => setS(old => ({ ...old, ...patch }))
  const change = async (action, message) => {
    try { await action(); setEvents(await repo.listEvents()); setToast(message) } catch { fail() }
  }
  const range = s.mode === 'range'
  const valid = s.start && s.end && s.start <= s.end
  const months = !range ? [s.month] : valid ? monthsBetween(s.start, s.end) : []
  const select = day => {
    set({ selected: day })
    if (innerWidth < 900) document.getElementById('day').scrollIntoView({ behavior: 'smooth' })
  }
  const go = n => set({ month: shiftMonth(s.month, n) })

  return (
    <>
      <div className="orbs" aria-hidden="true"><i /><i /><i /></div>
      <header className="glass">
        <h1>SemCal</h1>
        <nav>
          <button aria-pressed={!range} onClick={() => set({ mode: 'month' })}>Month</button>
          <button aria-pressed={range} onClick={() => set({ mode: 'range' })}>Date range</button>
        </nav>
        {range ? (
          <nav>
            <label>From<input type="date" value={s.start} onChange={e => set({ start: e.target.value })} /></label>
            <label>To<input type="date" value={s.end} min={s.start} onChange={e => set({ end: e.target.value })} /></label>
          </nav>
        ) : (
          <nav>
            <button aria-label="Previous month" onClick={() => go(-1)}>‹</button>
            <button onClick={() => set({ month: today().slice(0, 7), selected: today() })}>Today</button>
            <button aria-label="Next month" onClick={() => go(1)}>›</button>
          </nav>
        )}
      </header>
      <div className="legend" aria-label="Show or hide categories">
        {Object.entries(CATS).map(([name, c]) => (
          <button key={name} className="pill" style={{ '--c': c.color }} aria-pressed={!hidden.includes(name)} title={c.hint}
            onClick={() => setHidden(h => h.includes(name) ? h.filter(x => x !== name) : [...h, name])}>
            {name} <b>{events.filter(e => e.category === name).length}</b>
          </button>
        ))}
        <button className="pill" onClick={() => setEditing(true)}>Edit categories</button>
      </div>
      <main>
        <div className="months">
          {range && !valid && <p className="glass empty">Choose a start date that is on or before the end date.</p>}
          {months.map(m => <MonthGrid key={m} month={m} byDate={byDate} selected={s.selected} onSelect={select}
            start={range ? s.start : null} end={s.end} />)}
          {months.length === 60 && <p className="empty">Showing the first 60 months. Shorten the range to see later dates.</p>}
        </div>
        <div className="side">
        <DayPanel key={s.selected} date={s.selected} events={byDate[s.selected] || []}
          onAdd={() => setForm({ id: Date.now().toString(36) + Math.random().toString(36).slice(2), title: '', date: s.selected, time: '', category: Object.keys(CATS)[0], sub: Object.keys(Object.values(CATS)[0].subs)[0], notes: '' })}
          onEdit={e => setForm(CATS[e.category] ? e : { ...e, category: 'Other' })} onDelete={id => change(() => repo.deleteEvent(id), 'Event deleted')} />
        <section className="glass panel">
          <h2>Coming up</h2>
          {!upcoming.length && <p className="empty">No upcoming events.</p>}
          {upcoming.map(e => (
            <button key={e.id} className="next" style={{ '--c': meta(e).color }} onClick={() => set({ selected: e.date, month: e.date.slice(0, 7) })}>
              <span>{e.title}</span>
              <b>{daysLeft(e.date) === 0 ? 'Today' : daysLeft(e.date) === 1 ? 'Tomorrow' : `${daysLeft(e.date)} days`}</b>
            </button>
          ))}
        </section>
        </div>
      </main>
      {form && <EventForm initial={form} onClose={close} onSave={e => {
        setForm(null); set({ selected: e.date, month: e.date.slice(0, 7) }); change(() => repo.saveEvent(e), 'Event saved')
      }} />}
      {editing && <CategoryEditor onSave={saveCats} onClose={() => setEditing(false)} />}
      {toast && <div className="toast glass" role="status">{toast}</div>}
    </>
  )
}
