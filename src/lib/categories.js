const make = (color, icon, subs) => ({ color, icon, hint: '', subs })
export const DEFAULTS = {
  Work: make('#6673d6', '💼', { Task: '✅', Meeting: '👥', Deadline: '⏰' }),
  Personal: make('#c27294', '💜', { Plan: '🗓️', Reminder: '🔔' }),
  Study: make('#4795ab', '📚', { Class: '🏫', Preparation: '📖', Exam: '✍️' }),
  Other: make('#8b889e', '✨', { General: '🔹' }),
}
export const UNI = {
  'Official FYP': make('#b08a45', '🎓', { Sprint: '🏃', Evaluation: '📝', Deadline: '⏰' }),
  FYP: make('#8a70c4', '🚀', { 'Supervisor meeting': '🧑‍🏫', 'Team meeting': '👥', Task: '✅', Submission: '📤' }),
  'Sem-Exam': make('#bd656d', '📝', { Exam: '✍️', Preparation: '📖' }),
  'Sem-Projs': make('#47937e', '🛠️', { 'In progress': '⏳', Finish: '🏁', Submission: '📤', Presentation: '🎤' }),
  Exam: make('#547fb5', '🧠', { Exam: '✍️', Preparation: '📖' }),
}
// Current user's categories, set by App from saved settings
export const CATS = { ...DEFAULTS }
export const applyCats = next => { Object.keys(CATS).forEach(k => delete CATS[k]); Object.assign(CATS, next) }
export const meta = e => { const c = CATS[e.category] || CATS.Other; return { ...c, subIcon: c.subs[e.sub] || '🔹' } }
// recolors categories saved by the earlier theme
const OLD = {"#b794ff": "#6673d6", "#ff8fca": "#c27294", "#5cc8ff": "#4795ab", "#d5cfee": "#8b889e", "#ffc857": "#b08a45", "#c6f36b": "#8a70c4", "#ff7a7a": "#bd656d", "#3ee6c1": "#47937e", "#ffa05c": "#547fb5"}
export const calm = cats => Object.fromEntries(Object.entries(cats).map(([n, c]) => [n, { ...c, color: OLD[c.color] || c.color }]))
