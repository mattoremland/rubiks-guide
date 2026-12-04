import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Breadcrumbs from '../components/layout/Breadcrumbs'
import CubeDiagram from '../components/diagrams/CubeDiagram'
import TopPattern from '../components/diagrams/TopPattern'
import MoveSequence from '../components/notation/MoveSequence'
import SubStepLabel from '../components/content/SubStepLabel'
import { getDeck, dealCard, pyraminxMoves, trainerPuzzles } from '../lib/trainerDeck'
import { GRADES, loadStore, saveStore, schedule, isDue, isNew, today, previewIntervals, describeInterval } from '../lib/srs'

// The algorithm trainer: pick puzzles, then go through the cards that are due (plus a few new ones
// a day). Recall mode: look at the case, recall the algorithm, reveal, grade yourself. Real-cube
// mode: make the setup moves on a solved puzzle, do the algorithm from memory, and the puzzle
// should be solved again.

const DEFAULT_SETTINGS = { puzzles: ['3x3'], advanced: false, optional: false, mode: 'recall', newPerDay: 5 }

const shuffle = (list) => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

function eligible(deck, settings) {
  return deck.filter(c => settings.puzzles.includes(c.puzzle.slug)
    && (c.group === 'main' || (c.group === 'advanced' && settings.advanced) || (c.group === 'optional' && settings.optional)))
}

const newLeftToday = (store, settings) => Math.max(0, settings.newPerDay - (store.newToday.day === today() ? store.newToday.count : 0))

export default function TrainerPage() {
  const deck = useMemo(() => getDeck(), [])
  const [store, setStore] = useState(loadStore)
  const settings = { ...DEFAULT_SETTINGS, ...store.settings }
  const [session, setSession] = useState(null)

  const update = (next) => { saveStore(next); setStore(next) }
  const setSettings = (patch) => update({ ...store, settings: { ...settings, ...patch } })

  const start = (practiceAll) => {
    const pool = eligible(deck, settings)
    let picked
    if (practiceAll) picked = pool
    else {
      const due = pool.filter(c => isDue(store.cards[c.id]))
      const fresh = pool.filter(c => isNew(store.cards[c.id])).slice(0, newLeftToday(store, settings))
      picked = [...due, ...fresh]
    }
    // mixed order, so a case is recognized by its look rather than its place in a list
    const queue = shuffle(picked).map(c => dealCard(c))
    setSession({ queue, index: 0, revealed: false, setupShown: false, tally: { again: 0, hard: 0, good: 0, easy: 0 }, done: queue.length === 0 })
  }

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Puzzles', to: '/' }, { label: 'Algorithm Trainer' }]} />
      <h1 className="text-3xl font-bold text-text-primary mb-2">Algorithm Trainer</h1>
      {!session && <Setup deck={deck} store={store} settings={settings} setSettings={setSettings} start={start} />}
      {session && !session.done && (
        <Session session={session} setSession={setSession} store={store} update={update} settings={settings} />
      )}
      {session?.done && <Summary session={session} store={store} deck={deck} settings={settings} back={() => setSession(null)} />}
    </div>
  )
}

function Setup({ deck, store, settings, setSettings, start }) {
  const pool = eligible(deck, settings)
  const due = pool.filter(c => isDue(store.cards[c.id])).length
  const fresh = Math.min(pool.filter(c => isNew(store.cards[c.id])).length, newLeftToday(store, settings))
  const togglePuzzle = (slug) => setSettings({
    puzzles: settings.puzzles.includes(slug) ? settings.puzzles.filter(s => s !== slug) : [...settings.puzzles, slug],
  })
  return (
    <div className="space-y-6">
      <p className="text-text-secondary text-[15px] leading-relaxed max-w-prose">
        Practice the algorithms from each guide's Quick Reference. Each card shows a case: recall its algorithm, then grade
        yourself. Cards you know come back less and less often; the ones you miss come back soon.
      </p>

      <section className="bg-surface-raised border border-border rounded-xl p-5">
        <h2 className="text-base font-semibold text-text-primary mb-3">Puzzles</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {trainerPuzzles.map(p => {
            const cards = eligible(deck, { ...settings, puzzles: [p.slug] })
            const dueHere = cards.filter(c => isDue(store.cards[c.id])).length
            const on = settings.puzzles.includes(p.slug)
            return (
              <label key={p.slug} className={`flex items-center gap-2 rounded-lg border px-3 py-2 cursor-pointer transition-colors ${on ? 'border-accent bg-surface-hover' : 'border-border hover:border-accent/50'}`}>
                <input type="checkbox" checked={on} onChange={() => togglePuzzle(p.slug)} className="accent-indigo-500" />
                <span className="text-sm text-text-primary">{p.name}</span>
                <span className="ml-auto text-xs text-text-muted">{dueHere ? `${dueHere} due` : `${cards.length}`}</span>
              </label>
            )
          })}
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm text-text-secondary">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={settings.advanced} onChange={e => setSettings({ advanced: e.target.checked })} className="accent-indigo-500" />
            Include Advanced algorithms
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={settings.optional} onChange={e => setSettings({ optional: e.target.checked })} className="accent-indigo-500" />
            Include Optional algorithms
          </label>
        </div>
      </section>

      <section className="bg-surface-raised border border-border rounded-xl p-5">
        <h2 className="text-base font-semibold text-text-primary mb-3">Mode</h2>
        <div className="grid sm:grid-cols-2 gap-2">
          {[
            ['recall', 'Recall', 'Look at the case, recall the algorithm, then reveal it.'],
            ['real', 'Real cube', 'Make the setup moves on a solved puzzle, then solve it from memory.'],
          ].map(([key, name, text]) => (
            <label key={key} className={`flex gap-3 rounded-lg border px-3 py-2 cursor-pointer transition-colors ${settings.mode === key ? 'border-accent bg-surface-hover' : 'border-border hover:border-accent/50'}`}>
              <input type="radio" name="mode" checked={settings.mode === key} onChange={() => setSettings({ mode: key })} className="mt-1 accent-indigo-500" />
              <span>
                <span className="block text-sm font-medium text-text-primary">{name}</span>
                <span className="block text-xs text-text-muted">{text}</span>
              </span>
            </label>
          ))}
        </div>
        <label className="flex items-center gap-2 mt-4 text-sm text-text-secondary">
          New cards per day
          <input
            type="number" min={0} max={50} value={settings.newPerDay}
            onChange={e => setSettings({ newPerDay: Math.max(0, Math.min(50, Number(e.target.value) || 0)) })}
            className="w-16 rounded-md border border-border bg-surface px-2 py-1 text-text-primary"
          />
        </label>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button" onClick={() => start(false)} disabled={due + fresh === 0}
          className="rounded-lg bg-accent px-5 py-2 font-medium text-white hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Start: {due} due, {fresh} new
        </button>
        {pool.length > 0 && (
          <button type="button" onClick={() => start(true)} className="text-sm text-text-secondary hover:text-accent">
            Practice all {pool.length} anyway
          </button>
        )}
        {settings.puzzles.length === 0 && <span className="text-sm text-text-muted">Pick at least one puzzle.</span>}
      </div>
    </div>
  )
}

function Session({ session, setSession, store, update, settings }) {
  const deal = session.queue[session.index]
  const { card } = deal
  const real = settings.mode === 'real'
  const intervals = previewIntervals(store.cards[card.id])

  const reveal = () => setSession({ ...session, revealed: true })
  const grade = (key) => {
    const wasNew = isNew(store.cards[card.id])
    const day = today()
    const newToday = wasNew ? { day, count: (store.newToday.day === day ? store.newToday.count : 0) + 1 } : store.newToday
    update({ ...store, newToday, cards: { ...store.cards, [card.id]: schedule(store.cards[card.id], key, day) } })
    const queue = [...session.queue]
    // a missed card comes back a few cards later, in a fresh deal
    if (key === 'again') queue.splice(Math.min(session.index + 4, queue.length), 0, dealCard(card))
    const index = session.index + 1
    setSession({ ...session, queue, index, revealed: false, setupShown: false, tally: { ...session.tally, [key]: session.tally[key] + 1 }, done: index >= queue.length })
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (!session.revealed && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); reveal() }
      else if (session.revealed && ['1', '2', '3', '4'].includes(e.key)) grade(GRADES[Number(e.key) - 1].key)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const pyraminx = card.puzzle.type === 'pyraminx'
  const hold = pyraminx
    ? `with ${card.hold.bottom} on the bottom and ${card.hold.front} in front`
    : `with ${card.hold.top} on top and ${card.hold.front} in front`
  const animation = pyraminx
    ? { moves: pyraminxMoves(deal.answer), outlineMoves: true }
    : { alg: deal.answer, outlineMoves: true }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-text-muted">
        <span>Card {session.index + 1} of {session.queue.length}</span>
        <button type="button" onClick={() => setSession({ ...session, done: true })} className="hover:text-accent">End session</button>
      </div>
      <div className="bg-surface-raised border border-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <span className="rounded-md bg-surface-hover px-2 py-0.5 text-sm font-medium text-text-primary">{card.puzzle.name}</span>
          {card.group !== 'main' && <span className="text-xs text-text-muted capitalize">{card.group}</span>}
          {isNew(store.cards[card.id]) && <span className="text-xs text-accent">New</span>}
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-shrink-0 flex flex-col items-center gap-3">
            {/* the case; after the reveal it becomes the answer's animation */}
            <CubeDiagram
              key={`${session.index}-${session.revealed}`}
              puzzleType={card.puzzle.type}
              dimensions={card.puzzle.dimensions}
              state={deal.state}
              groups={session.revealed ? undefined : deal.groups}
              view={card.view}
              animation={session.revealed ? animation : undefined}
              size={240}
            />
            {card.pattern && !deal.topFirst && <TopPattern pattern={card.pattern} color={card.patternColor} size={72} />}
          </div>

          <div className="flex-1 min-w-0 space-y-4">
            {real ? (
              <div className="space-y-3 text-[15px] text-text-secondary">
                <p>Hold a solved {card.puzzle.name} {hold}. Make the setup moves, then solve it from memory: it should end up solved again.</p>
                {session.setupShown ? (
                  <div>
                    <p className="text-xs text-text-muted mb-1">Setup</p>
                    <div className="flex flex-wrap gap-1"><MoveSequence notation={deal.setup} /></div>
                  </div>
                ) : (
                  <button type="button" onClick={() => setSession({ ...session, setupShown: true })} className="rounded-lg border border-border px-3 py-1.5 text-sm text-text-primary hover:border-accent">
                    Show setup moves
                  </button>
                )}
              </div>
            ) : (
              <p className="text-[15px] text-text-secondary">What's the algorithm for this case?</p>
            )}

            {!session.revealed ? (
              <button type="button" onClick={reveal} className="rounded-lg bg-accent px-5 py-2 font-medium text-white hover:bg-accent/90">
                Show answer <span className="text-xs opacity-70">(space)</span>
              </button>
            ) : (
              <div className="space-y-3">
                <h2 className="flex items-center gap-2 text-base font-semibold text-text-primary">
                  {card.ref && <SubStepLabel label={card.ref} anchor={false} />}
                  {card.label}
                </h2>
                {deal.topFirst && (
                  <p className="flex items-center gap-2 text-sm text-text-secondary">Turn the top first: <MoveSequence notation={deal.topFirst} /></p>
                )}
                <div className="flex flex-wrap gap-1"><MoveSequence notation={card.moves} /></div>
                <Link
                  to={`/puzzle/${card.puzzle.slug}#${card.ref ? `step-${card.ref}` : `stage-${card.stage.slug}`}`}
                  className="inline-block text-sm text-text-secondary hover:text-accent"
                >
                  See it in the {card.puzzle.name} guide ({card.stage.name}) &rarr;
                </Link>
                <div>
                  <p className="text-xs text-text-muted mb-2">How did it go? (keys 1-4)</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {GRADES.map((g, i) => (
                      <button
                        key={g.key} type="button" onClick={() => grade(g.key)}
                        className={`rounded-lg border px-3 py-2 text-left transition-colors ${GRADE_STYLE[g.key]}`}
                      >
                        <span className="block text-sm font-medium">{i + 1}. {g.label}</span>
                        <span className="block text-xs opacity-80">{g.hint} &middot; {describeInterval(intervals[g.key])}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const GRADE_STYLE = {
  again: 'border-red-500/40 text-red-300 hover:bg-red-500/10',
  hard: 'border-amber-500/40 text-amber-300 hover:bg-amber-500/10',
  good: 'border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10',
  easy: 'border-sky-500/40 text-sky-300 hover:bg-sky-500/10',
}

function Summary({ session, store, deck, settings, back }) {
  const reviewed = Object.values(session.tally).reduce((a, b) => a + b, 0)
  const pool = eligible(deck, settings)
  const tomorrow = today(new Date(Date.now() + 24 * 60 * 60 * 1000))
  const dueTomorrow = pool.filter(c => isDue(store.cards[c.id], tomorrow)).length
  return (
    <div className="bg-surface-raised border border-border rounded-xl p-5 space-y-4">
      <h2 className="text-lg font-semibold text-text-primary">{reviewed ? 'Session done' : 'Nothing to review right now'}</h2>
      {reviewed > 0 && (
        <ul className="flex flex-wrap gap-4 text-sm">
          {GRADES.map(g => <li key={g.key} className={GRADE_STYLE[g.key].split(' ')[1]}>{g.label}: {session.tally[g.key]}</li>)}
        </ul>
      )}
      <p className="text-sm text-text-secondary">
        {dueTomorrow ? `${dueTomorrow} card${dueTomorrow === 1 ? '' : 's'} will be due by tomorrow.` : 'Nothing is due tomorrow for these puzzles.'}
      </p>
      <button type="button" onClick={back} className="rounded-lg border border-border px-4 py-2 text-sm text-text-primary hover:border-accent">
        Back to the trainer
      </button>
    </div>
  )
}
