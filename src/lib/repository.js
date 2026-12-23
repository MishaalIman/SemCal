// Data layer. To add Supabase, write an object with these same async methods and export it instead.
import { iso } from './dates'
const read = (key, fallback) => {
  const raw = localStorage.getItem(key)
  if (raw === null) return fallback
  try { return JSON.parse(raw) } catch { localStorage.setItem(key + '.backup', raw); return fallback }
}
const write = (key, v) => localStorage.setItem(key, JSON.stringify(v))
const sample = (id, days, title, time, category, sub) => {
  const d = new Date(); d.setDate(d.getDate() + days)
  return { id, title, date: iso(d), time, category, sub, notes: 'Sample: edit or delete me' }
}
const samples = () => [
  sample('b1', 0, 'Team meeting', '11:00', 'Work', 'Meeting'),
  sample('b2', 2, 'Revise chapter 4', '17:00', 'Study', 'Preparation'),
  sample('b3', 4, 'Dinner with family', '20:00', 'Personal', 'Plan'),
]
export const repository = {
  async listEvents() {
    const found = read('semcal.events', null)
    if (found) return found
    const seeded = samples(); write('semcal.events', seeded); return seeded
  },
  async saveEvent(e) { write('semcal.events', [...(await this.listEvents()).filter(x => x.id !== e.id), e]) },
  async deleteEvent(id) { write('semcal.events', (await this.listEvents()).filter(x => x.id !== id)) },
  async getSettings() { return read('semcal.settings', {}) },
  async saveSettings(s) { write('semcal.settings', s) },
}
