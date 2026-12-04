// Spaced repetition for the algorithm trainer (SM-2, the scheme Anki grew from), saved in this
// browser. Each card keeps { reps, ease, interval (days), due (YYYY-MM-DD), lapses, seen }.
// A right answer pushes the next review further out; "Again" starts the card over.

const KEY = 'trainer:v1'
const DAY = 24 * 60 * 60 * 1000

export const GRADES = [
  { key: 'again', label: 'Again', hint: 'Forgot it' },
  { key: 'hard', label: 'Hard', hint: 'Got it, slowly' },
  { key: 'good', label: 'Good', hint: 'Got it' },
  { key: 'easy', label: 'Easy', hint: 'Instant' },
]

// Local calendar day, so "due today" follows the user's own clock.
export function today(now = new Date()) {
  const d = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return d.toISOString().slice(0, 10)
}
const addDays = (day, n) => today(new Date(new Date(`${day}T12:00:00`).getTime() + n * DAY))

export function loadStore() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && s.cards) return { settings: {}, newToday: { day: '', count: 0 }, ...s }
  } catch { /* a missing or broken store starts fresh */ }
  return { cards: {}, settings: {}, newToday: { day: '', count: 0 } }
}
export const saveStore = (store) => localStorage.setItem(KEY, JSON.stringify(store))

export const isNew = (rec) => !rec || !rec.seen
export const isDue = (rec, day = today()) => !!rec?.seen && rec.due <= day

// The card's record after a grade. `rec` may be missing (a new card).
export function schedule(rec, grade, day = today()) {
  const r = { reps: 0, ease: 2.5, interval: 0, lapses: 0, ...rec, seen: true, last: day }
  if (grade === 'again') {
    r.reps = 0
    r.lapses += r.interval > 0 ? 1 : 0
    r.ease = Math.max(1.3, r.ease - 0.2)
    r.interval = 0
  } else {
    const first = r.reps === 0
    if (grade === 'hard') {
      r.ease = Math.max(1.3, r.ease - 0.15)
      r.interval = first ? 1 : Math.max(r.interval + 1, Math.round(r.interval * 1.2))
    } else if (grade === 'good') {
      r.interval = first ? 1 : r.reps === 1 ? 3 : Math.max(r.interval + 1, Math.round(r.interval * r.ease))
    } else {
      r.ease += 0.15
      r.interval = first ? 4 : Math.max(r.interval + 1, Math.round(r.interval * r.ease * 1.3))
    }
    r.reps += 1
  }
  r.due = addDays(day, r.interval)
  return r
}

// How far out each grade would push the card, for the buttons ("3 days").
export function previewIntervals(rec, day = today()) {
  return Object.fromEntries(GRADES.map(g => [g.key, schedule(rec, g.key, day).interval]))
}
export const describeInterval = (days) => (days === 0 ? 'again soon' : days === 1 ? '1 day' : days < 31 ? `${days} days` : `${Math.round(days / 30)} mo`)
