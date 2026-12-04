import { puzzles } from '../data/puzzles.js'
import { getMethod } from '../data/methods/index.js'
import { applyAlg, solvedState } from './cube3d.js'
import { applyTurn } from './pyraminx3d.js'

// The algorithm trainer's cards: every Quick Reference row of every guide. Each card's case is a
// solved puzzle with the algorithm undone, so doing the algorithm solves it again. That makes the
// picture match what you get by making the setup moves on a real, solved puzzle.

export const COLOR_NAMES = { W: 'white', Y: 'yellow', G: 'green', B: 'blue', R: 'red', O: 'orange' }

// One move written backwards: R -> R', R' -> R, R2 stays R2 (a half turn is its own undo).
const invertToken = (t) => (t.endsWith("2'") ? t.slice(0, -1) : t.endsWith('2') ? t : t.endsWith("'") ? t.slice(0, -1) : `${t}'`)
export const tokens = (alg) => alg.replace(/[()]/g, ' ').trim().split(/\s+/).filter(Boolean)
export const invertAlg = (alg) => tokens(alg).reverse().map(invertToken).join(' ')

// --- puzzles -------------------------------------------------------------------------------------

// Pyraminx moves as in its step 3 (red on the bottom): U top corner, L front-left, R front-right,
// B back; lowercase is the tip alone; a plain letter is clockwise as seen on screen (dir +1).
const PYRAMINX_VERTEX = { U: 'apex', L: 'fl', R: 'fr', B: 'back' }
export function pyraminxMoves(alg) {
  return tokens(alg).map(t => ({
    vertex: PYRAMINX_VERTEX[t[0].toUpperCase()],
    layer: t[0] === t[0].toLowerCase() ? 'tip' : 'big',
    dir: t.endsWith("'") ? -1 : 1,
  }))
}
const PYRAMINX_SOLVED = { F: Array(9).fill('Y'), L: Array(9).fill('B'), R: Array(9).fill('G'), D: Array(9).fill('R') }

const cubeEngine = {
  apply: (state, alg) => (alg.trim() ? applyAlg(state, alg) : state),
  solved: (puzzle) => solvedState(puzzle.dimensions),
}
const pyraminxEngine = {
  apply: (state, alg) => pyraminxMoves(alg).reduce((s, m) => applyTurn(s, m.vertex, m.layer, m.dir), state),
  solved: () => PYRAMINX_SOLVED,
}
export const engineFor = (puzzle) => (puzzle.type === 'pyraminx' ? pyraminxEngine : cubeEngine)

// Every face one color (the puzzle is solved, however it is held).
export const isSolved = (state) => Object.values(state).every(face => face.every(c => c === face[0]))

// The 24 ways to hold a cube (fewer distinct ones on a cuboid).
const HOLDS = ['', 'y', 'y2', "y'"].flatMap(y => ['', 'x', 'x2', "x'", 'z', "z'"].map(r => `${r} ${y}`.trim()))

// The solved puzzle held the way that matches `reference` best (a case the guide shows, or the
// cube after its algorithm), so the trainer keeps each guide's colors on top and in front.
function holdFor(puzzle, reference) {
  const engine = engineFor(puzzle)
  const solved = engine.solved(puzzle)
  if (puzzle.type === 'pyraminx' || !reference) return solved
  let best = solved, bestScore = -1
  for (const h of HOLDS) {
    const s = engine.apply(solved, h)
    if (Object.keys(s).some(f => s[f].length !== reference[f].length)) continue
    const score = Object.keys(s).reduce((n, f) => n + s[f].filter((c, i) => c === reference[f][i]).length, 0)
    if (score > bestScore) { best = s; bestScore = score }
  }
  return best
}

// Outline each sticker that differs from the solved puzzle, when there are few enough to read.
function changedStickers(state, solved, max = 10) {
  const out = []
  for (const f of Object.keys(state)) state[f].forEach((c, i) => { if (c !== solved[f][i]) out.push({ face: f, indices: [i] }) })
  return out.length <= max ? out : []
}

// Steps whose cases may start with the top turned any way (you turn U to match first).
const TOP_TURN_STAGES = { '3x3': ['last-layer'], '2x2': ['yellow-top'] }

function cardsFor(puzzle) {
  const method = getMethod(puzzle.slug)
  if (!method) return []
  const engine = engineFor(puzzle)
  const cards = []
  for (const stage of method.stages) {
    let group = 'main'
    for (const item of stage.quick ?? []) {
      if (item.heading) {
        group = /^Advanced/i.test(item.heading) ? 'advanced' : /^Optional/i.test(item.heading) ? 'optional' : 'main'
        continue
      }
      if (!item.moves) continue
      const train = item.train ?? item.moves
      // a picture-only row (the 3x3x3 one-look patterns) takes its cube from the step's Advanced panel
      const source = item.state ?? stage.advanced?.cases?.find(c => c.moves === item.moves)?.state
      let state, groups
      if (source && isSolved(engine.apply(source, train))) {
        // the guide's own case already comes from a solved puzzle
        state = source
        groups = item.state ? item.groups : undefined
      } else {
        const hold = holdFor(puzzle, source ? engine.apply(source, train) : null)
        state = engine.apply(hold, invertAlg(train))
        groups = changedStickers(state, hold)
      }
      const solvedHold = engine.apply(state, train)
      const id = `${puzzle.slug}:${item.ref ?? item.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
      cards.push({
        id,
        puzzle,
        stage: { slug: stage.slug, name: stage.name },
        group,
        label: item.label,
        ref: item.ref,
        moves: train,
        state,
        groups,
        view: item.view,
        pattern: item.pattern,
        patternColor: item.patternColor,
        topTurns: group === 'optional' || (TOP_TURN_STAGES[puzzle.slug] ?? []).includes(stage.slug),
        // how to hold the solved puzzle before the setup moves
        hold: puzzle.type === 'pyraminx'
          ? { top: null, front: COLOR_NAMES[solvedHold.F[4]], bottom: COLOR_NAMES[solvedHold.D[4]] }
          : { top: COLOR_NAMES[solvedHold.U[0]], front: COLOR_NAMES[solvedHold.F[0]] },
      })
    }
  }
  return cards
}

export const trainerPuzzles = puzzles.filter(p => getMethod(p.slug))

let deck
export function getDeck() {
  deck ??= trainerPuzzles.flatMap(cardsFor)
  return deck
}

// One showing of a card: the case, maybe with the top turned first, and what solves it.
export function dealCard(card, random = Math.random) {
  const engine = engineFor(card.puzzle)
  const k = card.topTurns ? Math.floor(random() * 4) : 0
  const turn = ['', 'U', 'U2', "U'"][k]
  const undo = ['', "U'", 'U2', 'U'][k]
  return {
    card,
    state: turn ? engine.apply(card.state, turn) : card.state,
    // highlights move with the top layer only when it's not turned, so leave them off then
    groups: turn ? [] : card.groups,
    topFirst: undo,
    setup: [invertAlg(card.moves), turn].filter(Boolean).join(' '),
    answer: [undo, card.moves].filter(Boolean).join(' '),
  }
}
