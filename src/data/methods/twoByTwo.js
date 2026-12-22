import { applyAlg, solvedState } from '../../lib/cube3d.js'

// Example solve. Held with white on the bottom, blue on the left and red at the front.
// Every later state is this scramble with the documented moves applied (see applyAlg), so the
// example follows one real solve from start to finish.
const SCRAMBLE = {
  U: ['W', 'Y', 'G', 'B'],
  D: ['G', 'Y', 'W', 'R'],
  F: ['O', 'Y', 'O', 'G'],
  B: ['R', 'G', 'B', 'O'],
  R: ['O', 'B', 'R', 'W'],
  L: ['R', 'W', 'B', 'Y'],
}

const INSERT = "R U R' U'"
const ORIENT = "R' U' R U' R' U2 R"
const SWAP = "L' U R' D2 R U' R' D2 R2"

const STEP1 = 'R U F'
const STEP2 = 'U'
const STEP3 = `${INSERT} ${INSERT} ${INSERT}`
const STEP4 = 'y U'
const STEP5 = INSERT
const STEP7 = "U'"

const S1 = applyAlg(SCRAMBLE, STEP1)
// Step 1's goal: the two white-blue corners on the top front, white as a bar on top, blue facing you.
// Turning the whole cube upside down (z2) and then to the left (y) gives the Step 2 hold: white
// down, blue on the left.
const PAIRED = applyAlg(S1, "x2' y'")
const FLIP = 'z2 y'
const S2 = applyAlg(S1, STEP2)
const S3 = applyAlg(S2, STEP3)
const S4 = applyAlg(S3, STEP4)
const S5 = applyAlg(S4, STEP5)
const S6 = applyAlg(S5, ORIENT)
// the bottom turned so the whole right side matches the headlights (described in 7a, not animated)
const LINED_UP = applyAlg(S6, 'D')
const S7 = applyAlg(LINED_UP, STEP7)

// Bottom solved with two yellow corners on top, turned so a yellow sticker faces left on the
// back-left corner (the 6b set-up).
const TWO_YELLOW = applyAlg(solvedState(2), "z2 y' F R U R' U' F' U2")

// Sticker indices (2x2): U/D 0 back-left 1 back-right 2 front-left 3 front-right as seen from above
// (D: 0 front-left 1 front-right 2 back-left 3 back-right as seen from below); side faces
// 0 top-left 1 top-right 2 bottom-left 3 bottom-right as you look at that face.
const TOP_FRONT_RIGHT = [{ face: 'U', indices: [3] }, { face: 'F', indices: [1] }, { face: 'R', indices: [0] }]
const RIGHT_SIDE = [{ face: 'R', indices: [0, 1, 2, 3] }]
// Pieces as [column from left, row from bottom, depth from back]
const TOP_FRONT_PAIR = [[0, 1, 1], [1, 1, 1]]
const WHITE_BAR = [{ face: 'U', indices: [2, 3] }]
// the same bar once it is on the bottom left, facing down (hidden, so it shows through the cube)
const WHITE_BAR_DOWN = [{ face: 'D', indices: [0, 2] }]
// pale blue, so outlines stand out against white stickers
const ON_WHITE = '#7DD3FC'

// Notation demos for the left and bottom faces
const LEFT_DEMO = { x: 25, y: -20 }

export const twoByTwoNotation = {
  intro:
    'Hold the cube with one face toward you. Each face is named by where it is: U (up), D (down), F (front), B (back), L (left) and R (right).',
  figures: [
    {
      state: SCRAMBLE,
      labels: { U: 'U', F: 'F', R: 'R' },
      caption: 'U, F and R are the top, front and right faces. L, D and B are the left, bottom and back faces, hidden here.',
    },
  ],
  directions:
    "A letter on its own means turning that face clockwise, as if you were looking straight at it. An apostrophe (') means counterclockwise, and a 2 means do the move twice (U2 is U then U again). y turns the whole cube clockwise as seen from above, the same way as U.",
  state: SCRAMBLE,
  moves: [
    { notation: 'R', label: 'Right face, clockwise' },
    { notation: "R'", label: 'Right face, counterclockwise' },
    { notation: 'U', label: 'Top face, clockwise' },
    { notation: "U'", label: 'Top face, counterclockwise' },
    { notation: 'L', label: 'Left face, clockwise', view: LEFT_DEMO, labels: { U: 'U', L: 'L', F: 'F' } },
    { notation: "L'", label: 'Left face, counterclockwise', view: LEFT_DEMO, labels: { U: 'U', L: 'L', F: 'F' } },
    { notation: 'D', label: 'Bottom face, clockwise', view: LEFT_DEMO, labels: { L: 'L', F: 'F', D: 'D' } },
    { notation: "D'", label: 'Bottom face, counterclockwise', view: LEFT_DEMO, labels: { L: 'L', F: 'F', D: 'D' } },
    { notation: 'y', label: 'Whole cube, clockwise from above' },
  ].map(m => ({ ...m, animation: { alg: m.notation, outlineMoves: true, loop: true } })),
}

export const twoByTwoMethod = {
  name: "Beginner's Method",
  description: 'Solve the white layer first, then orient and position the yellow corners.',
  notation: twoByTwoNotation,
  previewState: SCRAMBLE,
  stages: [
    {
      slug: 'white-blue',
      name: 'Step 1: Match White and Blue',
      description:
        'Find the two corners that have both white and blue on them, and bring them together so that both colors match up. To do this, keep one of them still and turn only the faces it is not part of, until the other one lands next to it.',
      figures: [
        {
          state: PAIRED,
          pieces: TOP_FRONT_PAIR,
          highlightColor: ON_WHITE,
          caption: 'The two white-blue corners side by side: their white stickers make a bar on top, and their blue stickers make a bar facing you.',
        },
      ],
      algorithms: [],
    },
    {
      slug: 'white-red',
      name: 'Step 2: Position the White-Red Corner',
      description:
        "Turn the cube so the white bar is on the bottom left. Then find the corner with white and red that isn't part of the bar, and turn the top until it is at the front right, directly above the spot next to the bar. If that corner is in the bottom half, turn the right face (`R`) until it is in that position.",
      // the whole cube turns (no face turn), taking the white bar from the top front to the bottom left
      animation: {
        state: PAIRED,
        alg: FLIP,
        moveLetters: false,
        highlightBefore: WHITE_BAR,
        highlightAfter: WHITE_BAR_DOWN,
        highlightColor: ON_WHITE,
        caption: 'Turn the whole cube upside down, then turn it so blue is on the left. The white bar from step 1 is now on the bottom left, facing down (shown through the cube).',
      },
      closing: {
        figure: {
          state: S1,
          animation: {
            alg: STEP2,
            outlineMoves: true,
            // red on the front of the white bar, then red on the corner that will drop in beside it
            highlightBefore: [{ face: 'F', indices: [2] }],
            highlightAfter: [{ face: 'F', indices: [2] }, { face: 'R', indices: [0] }],
          },
          caption:
            'The front of the white bar is red, so the corner that goes next to it must also have red. Only one of the two remaining white corners does. In this example, a single `U` brings it to the top front right, directly above the spot where it needs to go. It doesn\'t matter which face of that corner is white, as long as one of them is: here it is the top face, but it could be any of the three.',
        },
      },
      algorithms: [],
    },
    {
      slug: 'insert',
      name: 'Step 3: Insert the Corner',
      quick: [
        { label: 'Insert a white corner (repeat until it is in)', moves: INSERT, ref: '3a', state: S2, groups: TOP_FRONT_RIGHT },
      ],
      description:
        "Do `R U R' U'` until the corner is slotted in and correctly oriented.",
      animation: {
        state: S2,
        alg: STEP3,
        outlineMoves: true,
        // the inserted corner, with its red now beside the red of the white bar
        highlightAfter: [{ face: 'F', indices: [2, 3] }, { face: 'R', indices: [2] }],
        caption: "You may need to repeat the algorithm a few times, depending on which face of the corner was white. In this example, it takes three times.",
      },
      algorithms: [],
    },
    {
      slug: 'last-white',
      name: 'Step 4: Position the Last White Corner',
      description:
        'Turn the whole cube (`y`) so the empty white slot is at the front right. Then rotate the top face so the corner with the last remaining white face is directly above the location it needs to go. As in step 2b, it doesn\'t matter which side of that corner is white, only that the corner is in the right position.',
      animation: {
        state: S3,
        alg: STEP4,
        outlineMoves: true,
        highlightAfter: TOP_FRONT_RIGHT,
      },
      algorithms: [],
    },
    {
      slug: 'insert-last',
      name: 'Step 5: Insert the Last Corner',
      description: `Repeat step 3: do \`${INSERT}\` until the corner is slotted in and correctly oriented.`,
      animation: {
        state: S4,
        alg: STEP5,
        outlineMoves: true,
        highlightAfter: [{ face: 'F', indices: [2, 3] }, { face: 'R', indices: [2, 3] }],
        caption: 'The bottom half of the cube is now completely solved, with white on the bottom.',
      },
      algorithms: [],
    },
    {
      slug: 'yellow-top',
      name: 'Step 6: Yellow Top',
      quick: [
        { label: 'All yellow on top (repeat)', moves: ORIENT, ref: '6c', state: S5, groups: [{ face: 'U', indices: [0] }] },
      ],
      description: `The aim of this step is to solve the yellow face on top. Keep white on the bottom and look at the top: all four corners there have yellow on them, but the yellow may not be facing up yet. There are several possible configurations, with yellow facing up on none, one, two or all four of the corners. If it is all four, go on to step 7. Otherwise, turn the top to match your case below (6a or 6b), then do \`${ORIENT}\`. Look at the top again and repeat until it is all yellow.`,
      figures: [
        {
          state: S5,
          groups: [{ face: 'U', indices: [0] }],
          caption:
            'If a single corner has yellow facing up, you want it in the top left position when you execute the algorithm.',
        },
        {
          state: TWO_YELLOW,
          groups: [{ face: 'L', indices: [0] }],
          caption:
            'If no corners or two corners have yellow facing up, turn the top so a yellow sticker faces left on the back-left corner, then execute the algorithm.',
        },
      ],
      animation: {
        state: S5,
        alg: ORIENT,
        outlineMoves: true,
        highlightAfter: [{ face: 'U', indices: [0, 1, 2, 3] }],
        caption: 'In this example the single yellow corner is already in the top left, so one round makes the top all yellow.',
      },
      algorithms: [],
    },
    {
      slug: 'yellow-corners',
      name: 'Step 7: Orient the Yellow Corners',
      description: 'Orient the yellow corners.',
      figures: [
        {
          state: LINED_UP,
          groups: RIGHT_SIDE,
          caption:
            "In most cases, you will have a side that is actually paired up correctly. If so, move this to the right face with yellow on top, and rotate the bottom of the cube until the entire right side is solved, as shown here. Then do `U'`. The matching side is green in this example, but on your cube it could be any color, or there may be no matching side at all. If nothing matches, skip to step 8 and do the algorithm with yellow on top. That will give you a matching side, so you can then come back and do steps 7 and 8.",
        },
      ],
      animation: {
        state: LINED_UP,
        alg: STEP7,
        outlineMoves: true,
        highlightBefore: RIGHT_SIDE,
        caption: "From the position in 7a, do `U'`. Keep holding the cube this way for step 8.",
      },
      algorithms: [],
    },
    {
      slug: 'swap',
      name: 'Step 8: Finish',
      quick: [
        { label: "Finish (after lining up green face and doing U')", moves: SWAP, ref: '8a', state: S7 },
      ],
      description: `Do \`${SWAP}\`.`,
      animation: {
        state: S7,
        alg: SWAP,
        outlineMoves: true,
      },
      closing: {
        text: 'The cube ends with white facing you. Turn it so white is back on the bottom. The cube is now either solved, or you will have to repeat steps 7 and 8 one more time.',
      },
      algorithms: [],
    },
  ],
}
