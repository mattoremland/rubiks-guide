import { topEdgeQuick, mNotation } from './topEdgeSwaps.js'
import { applyAlg, solvedState } from '../../lib/cube3d.js'

// Held as in the user's photo for the last two centers: blue on top, orange in front.
const HOLD = applyAlg(solvedState(6), "x' y'")
const SCRAMBLE = applyAlg(HOLD, "3Rw' 3Fw' Dw b Dw f2 3Rw2 U2 3Fw 3Uw' l' b Rw2 3Uw r' 3Uw' R2 U' l' b' 3Rw2 u B' d B Uw B' U' r Uw' Bw2 l' B Uw 3Rw' u L2 D' B2 R")

const LOW_VIEW = { x: 25, y: -20 }

const card = (m) => ({ ...m, animation: { alg: m.notation, outlineMoves: true, loop: true } })

export const sixBySixNotation = {
  intro:
    'Hold the cube with one face toward you. Each face is named by where it is: U (up), D (down), F (front), B (back), L (left) and R (right). A 6x6x6 has six layers each way, so besides the outer faces you can also turn the inner layers.',
  figures: [
    {
      state: SCRAMBLE,
      labels: { U: 'U', F: 'F', R: 'R' },
      caption: 'U, F and R are the top, front and right faces. L, D and B are the left, bottom and back faces, hidden here.',
    },
  ],
  directions:
    "A letter on its own means turning that face clockwise, as if you were looking straight at it. An apostrophe (') means counterclockwise, and a 2 means do the move twice (U2 is U then U again).",
  state: SCRAMBLE,
  moves: [
    { notation: 'R', label: 'Right face, clockwise' },
    { notation: "R'", label: 'Right face, counterclockwise' },
    { notation: 'U', label: 'Top face, clockwise' },
    { notation: "U'", label: 'Top face, counterclockwise' },
    { notation: 'F', label: 'Front face, clockwise' },
    { notation: "F'", label: 'Front face, counterclockwise' },
    { notation: 'L', label: 'Left face, clockwise', view: LOW_VIEW, labels: { U: 'U', L: 'L', F: 'F' } },
    { notation: "L'", label: 'Left face, counterclockwise', view: LOW_VIEW, labels: { U: 'U', L: 'L', F: 'F' } },
  ].map(card),
  sections: [
    {
      text:
        "A lowercase letter turns only the second layer in from that face: r is the second layer from the right. A 3 in front of a letter turns only the third layer in: 3R is the third layer from the right and 3L the third layer from the left. On a 6x6x6 those are the two middle layers. Bigger numbers count further in from the same face: 4D is the fourth layer up from the bottom and 5D the fifth. 2D is the second layer up from the bottom, the same as d. They turn the same way as the face they're named after, so 3L' turns the same way as L'. (Some guides write r as 2R.)",
      moves: [
        { notation: 'r', label: 'Second layer from the right, clockwise' },
        { notation: "r'", label: 'Second layer from the right, counterclockwise' },
        { notation: '3R', label: 'Third layer from the right, clockwise' },
        { notation: "3R'", label: 'Third layer from the right, counterclockwise' },
        { notation: '3L', label: 'Third layer from the left, clockwise' },
        { notation: "3L'", label: 'Third layer from the left, counterclockwise' },
      ].map(card),
    },
    {
      text:
        'A w after the letter means a wide turn: that face together with the layers next to it. Rw and Lw turn two layers, a 3 in front (3Dw, 3Uw) means three layers, and a 4 (4Rw) means four. They turn the same way as the face. x turns the whole cube the same way as R.',
      moves: [
        { notation: 'Rw', label: 'Right two layers, clockwise' },
        { notation: 'Lw', label: 'Left two layers, clockwise' },
        { notation: '3Dw', label: 'Bottom three layers, clockwise', view: LOW_VIEW, labels: { L: 'L', F: 'F' } },
        { notation: "4Rw'", label: 'Right four layers, counterclockwise' },
        { notation: 'x', label: 'Whole cube, toward the back' },
      ].map(card),
    },
    mNotation(card, true),
  ],
}

// Every center solved; edges and corners scrambled with outer turns and center-safe edge swaps.
const CENTERS_DONE = applyAlg(HOLD, "R' U R F' Dw R F' U R' F Dw' U' R2 F R2 3d R F' U R' F 3d' U2 F U' F2 3d R F' U R' F 3d' F' U F R Dw R F' U R' F Dw' R' F2 R2 F u R F' U R' F u' F' R U2 F R'")
const OUTER = "3L' U Rw U' 3L U Rw'"
const MIDDLE = "3L' U 3R U' 3L U 3R'"
// one layer wider than OUTER, so it carries a stacked pair at once
const PAIR = "3L' U 3Rw U' 3L U 3Rw'"
// built backwards from the solved centers, so each algorithm really solves its case
const S1A = applyAlg(CENTERS_DONE, "Rw U' 3L' U Rw' U' 3L")
const S1C = applyAlg(CENTERS_DONE, "3Rw U' 3L' U 3Rw' U' 3L")
const S1B = applyAlg(CENTERS_DONE, "3R U' 3L' U 3R' U' 3L")
const C16 = [7, 8, 9, 10, 13, 14, 15, 16, 19, 20, 21, 22, 25, 26, 27, 28] // the 16 center stickers of a face
const one = (stickers) => stickers.map(([face, i]) => ({ face, indices: [i] }))

// Step 2 examples: every edge paired (outer turns only), then each case built backwards from it.
const REDUCED = applyAlg(HOLD, "R2 U F' L D2 B R' U2 F D' L2 B' U R F2 D L' B2 U' R'")
// the 4x4x4 step 4 pairing algorithm, with 3Dw (half the cube) for Dw
const LAST_TWO = "3Dw R F' U R' F 3Dw'"
// the 5x5x5 step 3c algorithm, with 4Rw (outer layers through both inner layers) for its 3Rw
const FIX_EDGE = "Rw U2 x Rw U2 Rw U2 Rw' U2 Lw U2 (4Rw') U2 Rw U2 Rw' U2 Rw'"
const S2A = applyAlg(REDUCED, "3Dw F' R U' R' F R' 3Dw'")
const S2A_WRONG = one([['F', 18], ['F', 24], ['F', 11], ['F', 17], ['R', 6], ['R', 12]])
// the outer pieces of the top front edge flipped (built with the standard flip, so FIX_EDGE undoes it)
const S2B = applyAlg(REDUCED, "Rw2 B2 Lw F2 Rw' F2 U2 Rw' U2 Rw U2 Lw' U2 B2 Rw2")
// 2a with one layer (counted up from the bottom) in place of 3Dw pushes one piece out of the left
// edge and brings in the right edge's piece the same number down from the top. Each example is
// built backwards from the paired cube, so its one go really solves it.
const PUSH_3D = "3D R F' U R' F 3D'"
const S2C_5D = applyAlg(REDUCED, "5D F' R U' F R' 5D'")
const S2C_3D = applyAlg(REDUCED, "3D F' R U' F R' 3D'")
// both stickers of the wrong left piece and of the right piece that comes in; seen from the left,
// the right piece's side sticker shows through the cube (as in the 5x5x5 steps 3a and 3b)
const S2C_5D_PIECES = [{ face: 'F', indices: [6] }, { face: 'L', indices: [11] }, { face: 'F', indices: [29] }, { face: 'R', indices: [24]}]
const S2C_3D_PIECES = [{ face: 'F', indices: [18] }, { face: 'L', indices: [23] }, { face: 'F', indices: [17] }, { face: 'R', indices: [12]}]
const LEFT_VIEW = { x: 22, y: -30, z: 0 }
const TOP_FRONT = [{ face: 'U', indices: [31, 32, 33, 34] }, { face: 'F', indices: [1, 2, 3, 4] }]

// Step 3: the 4x4x4's two parity algorithms with extra layers (3Rw / 3Lw for Rw / Lw, both inner
// layers for r and u). Examples are made like the 4x4x4's, from a solved cube held as on the 3x3x3
// page: green in front, orange on top and yellow on the left for the flipped edge (3x3x3 step 3),
// green on top for the last-layer edges (3x3x3 step 6).
const FLIP_EDGE_33 = "(3Rw U2) x (3Rw U2) (3Rw U2) (3Rw' U2) (3Lw U2) (3Rw' U2) (3Rw U2) (3Rw' U2) 3Rw'"
const SWAP_ACROSS = "(r2 3R2) U2 (r2 3R2) 3Uw2 (r2 3R2) (u2 3U2)"
const EDGE_CYCLE = "(F2 U L R') (F2 L' R U) F2" // 3x3x3 step 6f
const SOLVED = applyAlg(solvedState(6), 'y')
const inverse = (alg) => alg.replace(/[()]/g, ' ').trim().split(/\s+/).reverse()
  .map(t => (t.endsWith("'") ? t.slice(0, -1) : t.endsWith('2') ? t : `${t}'`)).join(' ')
// a scramble that keeps every edge correctly oriented, then the green/orange edge flipped at the top front
const ONE_FLIPPED = applyAlg(applyAlg(applyAlg(SOLVED, "z x'"), "F2 L2 U' R' F2 L2 R2"), inverse(FLIP_EDGE_33))
const GREEN_TOP = applyAlg(SOLVED, 'z y2')
const ACROSS = applyAlg(GREEN_TOP, inverse(SWAP_ACROSS))
// the front and right edges on top switched (green on top, white in front)
const NEXT_TO = applyAlg(GREEN_TOP, inverse(`${SWAP_ACROSS} y ${EDGE_CYCLE}`))
const EDGE_ROW = [1, 2, 3, 4]

export const sixBySixMethod = {
  name: 'Reduction Method',
  callout:
    'Important: the 6x6x6 does *not* have fixed centers. On a 3x3x3 the center pieces never move, so they tell you where each color goes. On a 6x6x6, like the 4x4x4, each center is sixteen loose pieces that move around, so we build the centers ourselves, and we need to solve them in a particular orientation: white opposite yellow, red opposite orange and blue opposite green, with blue to the right of red when white is on top.',
  description: '',
  notation: sixBySixNotation,
  previewState: SCRAMBLE,
  stages: [
    {
      slug: 'last-two-centers',
      name: 'Step 1: Solve the Last 2 Centers',
      quick: [
        { label: 'Last 2 centers, outer piece', moves: OUTER, ref: '1a', state: S1A, groups: one([['F', 8], ['U', 8]]) },
        { label: 'Last 2 centers, middle piece', moves: MIDDLE, ref: '1b', state: S1B, groups: one([['F', 14], ['U', 14]]) },
        { heading: 'Advanced: not needed for the main solve' },
        { label: 'Two stacked pieces on each center', moves: PAIR, state: S1C, groups: one([['F', 8], ['F', 14], ['U', 8], ['U', 14]]) },
      ],
      description:
        'With four centers done, the last two (here blue on top and orange in front) are solved with a commutator: it swaps a piece between the top and front centers without breaking anything else. Which layers you turn depends on where the stray piece sits.',
      algorithms: [
        {
          name: 'Stray piece next to the middle 2x2',
          moves: OUTER,
          setupState: S1A,
          animation: {
            alg: OUTER,
            outlineMoves: true,
            highlightBefore: one([['F', 8], ['U', 8]]),
            highlightAfter: [{ face: 'F', indices: C16 }, { face: 'U', indices: C16 }],
          },
          caseDescription:
            "Here the blue piece is in the front center's top row, second from the left, and the orange piece is in the top center's back row, second from the left. `3L' U Rw U' 3L U Rw'` swaps them. The top face ends a quarter turn off; that doesn't matter yet, since only the centers are solved.",
          tips: 'Turn F or U first to bring the stray pieces to these spots.',
        },
        {
          name: 'Stray piece in the middle 2x2',
          moves: MIDDLE,
          setupState: S1B,
          animation: {
            alg: MIDDLE,
            outlineMoves: true,
            highlightBefore: one([['F', 14], ['U', 14]]),
            highlightAfter: [{ face: 'F', indices: C16 }, { face: 'U', indices: C16 }],
          },
          caseDescription:
            "If the stray pieces are in the middle 2x2 of each center instead, use `3L' U 3R U' 3L U 3R'`. This one only moves middle pieces, so it can't fix a piece in the outer ring.",
          tips: "Slice the column we want to fix, rotate the top, and then slice up the column that 'completes' the incomplete row on the upper face. Then re-insert the original column and the remaining column on the front face.",
        },
      ],
      advanced: {
        title: 'Advanced: two stacked pieces on each center',
        intro:
          "If there are two stray pieces stacked on each center, the 1a commutator can't fix them one at a time: two stacked pieces never fit the same spots, so no amount of turning F or U lines both up for it. Instead make the second move one layer wider: with `3Rw` in place of `Rw`, it carries both pieces at once.",
        cases: [
          {
            name: 'Two stacked pieces on each center',
            moves: PAIR,
            state: S1C,
            animation: {
              alg: PAIR,
              outlineMoves: true,
              highlightBefore: one([['F', 8], ['F', 14], ['U', 8], ['U', 14]]),
              highlightAfter: [{ face: 'F', indices: C16 }, { face: 'U', indices: C16 }],
            },
            caption:
              "Here two blue pieces are stacked in the front center's second column and two orange pieces are stacked in the top center's second column.",
          },
        ],
      },
    },
    {
      slug: 'last-two-edges',
      name: 'Step 2: The Last Two Edges',
      quick: [
        { label: 'Last two edges, halves swapped', moves: LAST_TWO, ref: '2a', state: S2A, groups: S2A_WRONG },
        { label: 'Scrambled edge, held top front', moves: FIX_EDGE, ref: '2b', state: S2B, groups: one([['U', 31], ['U', 34], ['F', 1], ['F', 4]]) },
        { label: 'Last two edges, one wrong piece: 2a with one layer (here 3D)', moves: PUSH_3D, ref: '2c', state: S2C_3D, groups: S2C_3D_PIECES },
      ],
      description:
        'Each edge on a 6x6x6 is four pieces: two inner ones next to the middle and two outer ones near the corners. Pair them by slicing, as on the 5x5x5, until two edges are left. Those two are solved together with an algorithm, and sometimes one edge then has a pair of pieces flipped the wrong way round (edge-flip parity), which needs its own algorithm.',
      algorithms: [
        {
          name: 'The last two edges',
          moves: LAST_TWO,
          setupState: S2A,
          animation: {
            alg: LAST_TWO,
            outlineMoves: true,
            highlightBefore: S2A_WRONG,
            highlightAfter: [{ face: 'F', indices: [6, 12, 18, 24] }, { face: 'F', indices: [11, 17, 23, 29] }, { face: 'R', indices: [6, 12, 18, 24] }],
          },
          caseDescription:
            "Hold the last two edges on the front left and front right. Here the bottom half of the left edge and the top half of the right edge belong to the other edge. `3Dw R F' U R' F 3Dw'` swaps the halves. It's the [4x4x4's edge algorithm](/puzzle/4x4#stage-edges) `Dw R F' U R' F Dw'` with `3Dw` in place of `Dw`: on the 4x4x4 `Dw` turns half the cube, and on the 6x6x6 that takes three layers.",
          tips: 'Every other edge is already paired.',
        },
        {
          name: 'A scrambled edge (edge-flip parity)',
          moves: FIX_EDGE,
          setupState: S2B,
          animation: {
            alg: FIX_EDGE,
            outlineMoves: true,
            highlightBefore: one([['U', 31], ['U', 34], ['F', 1], ['F', 4]]),
            highlightAfter: TOP_FRONT,
          },
          caseDescription:
            "Sometimes one edge ends up with its outer pieces and its inner pair the wrong way round from each other. Treat the inner pair as one block, like the middle piece of a 5x5x5 edge, and use the [5x5x5 step 3c](/puzzle/5x5#step-3c) algorithm with the edge at the top front. The only change is that its `3Rw'` becomes `4Rw'`: the four layers from the right, through both inner layers.",
          tips: "Here the yellow/green edge's inner pair has green in front, but its outer pieces have yellow in front. It works the same if it's the inner pair that looks wrong; the whole edge just ends up flipped, which is fine at this point.",
        },
        {
          name: 'The last two edges, pieces mixed',
          figures: [
            {
              state: S2C_5D,
              groups: S2C_5D_PIECES,
              view: LEFT_VIEW,
              caption: 'Only piece 5 is wrong on the left: start with `5D`, and ensure that the correct piece is in the mirror-image layer `2D`.',
            },
            {
              state: S2C_3D,
              groups: S2C_3D_PIECES,
              view: LEFT_VIEW,
              caption: 'Only piece 3 is wrong on the left: start with `3D`, and ensure that the correct piece is in the mirror-image layer `4D`.',
            },
          ],
          caseDescription:
            "When the wrong pieces aren't in halves, keep the middle of 2a, `R F' U R' F`, and change only the move around it. Line up the edge you want to solve on the left and count its layers up from the bottom: `2D`, `3D`, `4D` and `5D`. Find a piece that doesn't belong: that's the layer you start with. If pieces 2, 3 and 4 are right, start with `5D` to push out the bad piece: `5D R F' U R' F 5D'`. If pieces 2, 4 and 5 are right, start with `3D` instead: `3D R F' U R' F 3D'`. Note that the piece that comes in will be from the mirror image on the right edge (layers 3 and 4 swap, and 2 and 5). Make sure the right edge is turned so the piece you want is there, as shown in the images.",
        },
      ],
    },
    {
      slug: 'like-a-3x3',
      name: 'Step 3: Solve It Like a 3x3x3',
      quick: [
        { label: 'A single flipped edge, held top front', moves: FLIP_EDGE_33, ref: '3a', state: ONE_FLIPPED, groups: TOP_FRONT },
        { label: 'Two edges across from each other on top', moves: SWAP_ACROSS, ref: '3b', state: ACROSS, groups: [{ face: 'F', indices: EDGE_ROW }, { face: 'B', indices: EDGE_ROW }] },
        // `train`: what the algorithm trainer asks for (this case also needs 6f)
        { label: 'Two edges next to each other on top, then 6f', moves: SWAP_ACROSS, train: `(${SWAP_ACROSS}) y ${EDGE_CYCLE}`, ref: '3c', state: NEXT_TO, groups: [{ face: 'F', indices: EDGE_ROW }, { face: 'R', indices: EDGE_ROW }] },
        ...topEdgeQuick(GREEN_TOP),
      ],
      description:
        'With the centers and edges done, the 6x6x6 behaves like a 3x3x3, so we solve it exactly as on the [3x3x3](/puzzle/3x3).',
      note:
        "Just like the [4x4x4](/puzzle/4x4#stage-like-a-3x3), two things can happen here that can't on a 3x3x3: a single flipped edge, and two edges on top that need switching. The algorithms are the 4x4x4's step 5 algorithms with extra layers. Where the 4x4x4 turns half the cube with `Rw` and `Lw`, the 6x6x6 turns half the cube with `3Rw` and `3Lw`. Where the 4x4x4 turns its one inner layer with `r` or `u`, the 6x6x6 turns both inner layers together: `r2 3R2` and `u2 3U2`.",
      algorithms: [
        {
          name: 'A single flipped edge',
          moves: FLIP_EDGE_33,
          setupState: ONE_FLIPPED,
          animation: { alg: FLIP_EDGE_33, outlineMoves: true, highlightBefore: TOP_FRONT, highlightAfter: TOP_FRONT },
          caseDescription:
            "On a 3x3x3 there's always an even number of edges to fix when making the cross (step 3 on the 3x3x3 page). On a 6x6x6, as on the 4x4x4, a single edge can be the wrong way round. Hold it at the top front and do the 4x4x4's algorithm with `3Rw` and `3Lw` in place of `Rw` and `Lw`.",
          tips: 'Held as in step 3 of the 3x3x3 (green in front, orange on top, yellow on the left). Here the green/orange edge at the top front has its green facing up instead of to the front.',
        },
        {
          name: 'Two edges across from each other',
          moves: SWAP_ACROSS,
          setupState: ACROSS,
          animation: {
            alg: SWAP_ACROSS,
            outlineMoves: true,
            highlightBefore: [{ face: 'F', indices: EDGE_ROW }, { face: 'B', indices: EDGE_ROW }],
            highlightAfter: [{ face: 'F', indices: EDGE_ROW }],
          },
          caseDescription:
            "On the top layer, two edges can be the only ones that don't match, which can't happen on a 3x3x3. This switches two edges across from each other. It's the 4x4x4's `r2 U2 r2 Uw2 r2 u2`, with both inner layers turning wherever the 4x4x4 turns one.",
          tips: 'Held as in step 6 of the 3x3x3 (green on top). Here the front and back edges on top are switched.',
        },
        {
          name: 'Two edges next to each other',
          moves: SWAP_ACROSS,
          setupState: NEXT_TO,
          animation: {
            alg: SWAP_ACROSS,
            outlineMoves: true,
            highlightBefore: [{ face: 'F', indices: EDGE_ROW }, { face: 'R', indices: EDGE_ROW }],
            // at the end three edges on top are wrong (the back one shown through the cube)
            pause: { after: 9, highlight: [{ face: 'F', indices: EDGE_ROW }, { face: 'R', indices: EDGE_ROW }, { face: 'B', indices: EDGE_ROW }] },
          },
          caseDescription:
            'If two edges next to each other need switching but the other two are correct, do the same algorithm to make three edges wrong, then use the 3x3x3 algorithm from [step 6f](/puzzle/3x3#step-6f).',
          tips: 'Here the front and right edges on top are switched. After the algorithm three edges are wrong and the left one is correct.',
        },
      ],
    },
  ],
}
