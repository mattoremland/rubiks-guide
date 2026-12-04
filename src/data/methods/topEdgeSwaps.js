import { applyAlg, dimsOf } from '../../lib/cube3d.js'

// Two optional last-layer algorithms that work on every cube from the 3x3x3 up, because M turns all
// the inner layers between L and R (the single middle layer on a 3x3x3). The first swaps the front and
// back edges on top and the left and right ones; the second swaps two pairs of neighboring edges.
export const SWAP_OPPOSITE_EDGES = "M2 U M2 U2 M2 U M2"
export const SWAP_NEIGHBOR_EDGES = "(M2 U M2 U) (M U2) (M2 U2) (M U2)"

const undo = (alg) => alg.replace(/[()]/g, ' ').trim().split(/\s+/).reverse()
  .map(t => (t.endsWith("'") ? t.slice(0, -1) : t.endsWith('2') ? t : `${t}'`)).join(' ')

// Quick Reference rows, from a solved cube held with the last layer on top; each case is that cube
// with the algorithm undone, with the edge stickers on the side faces' top rows outlined.
export function topEdgeQuick(solvedTop) {
  const n = dimsOf(solvedTop).x
  const row = Array.from({ length: n - 2 }, (_, i) => i + 1)
  const groups = ['F', 'R', 'B', 'L'].map(face => ({ face, indices: row }))
  return [
    { heading: 'Optional: quick fixes for the edges on top' },
    { label: 'Swap the front and back edges, and the left and right edges', moves: SWAP_OPPOSITE_EDGES, state: applyAlg(solvedTop, undo(SWAP_OPPOSITE_EDGES)), groups },
    { label: 'Swap two pairs of neighboring edges', moves: SWAP_NEIGHBOR_EDGES, state: applyAlg(solvedTop, undo(SWAP_NEIGHBOR_EDGES)), groups },
  ]
}

// The notation cards for M (each page passes its own card maker).
export const mNotation = (card, bigCube) => ({
  text: bigCube
    ? "M turns all the inner layers between L and R together, the same way as L (on a 3x3x3 it's the single middle layer). It's only used in the optional quick fixes for the edges on top, in the Quick Reference."
    : "M turns the middle layer between L and R, the same way as L. It's only used in the optional quick fixes for the edges on top, in the Quick Reference.",
  moves: [
    { notation: 'M', label: bigCube ? 'All inner layers between L and R, like L' : 'Middle layer, like L' },
    { notation: "M'", label: bigCube ? "All inner layers between L and R, like L'" : "Middle layer, like L'" },
  ].map(card),
})
