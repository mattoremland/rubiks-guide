import { Link } from 'react-router-dom'
import CubeDiagram from '../diagrams/CubeDiagram'
import { getPuzzleBySlug } from '../../data/puzzles'
import { getMethod } from '../../data/methods'

// The hub's link to the algorithm trainer, styled like the puzzle cards.
export default function TrainerCard() {
  const cube = getPuzzleBySlug('3x3')
  return (
    <Link
      to="/train"
      className="group relative block bg-surface-raised border border-border rounded-xl p-6 hover:border-accent/50 hover:bg-surface-hover transition-all"
    >
      <div className="flex items-center justify-center mb-4 h-32">
        <CubeDiagram puzzleType={cube.type} dimensions={cube.dimensions} state={getMethod('3x3').previewState} size={120} />
      </div>
      <h3 className="text-lg font-semibold text-center text-text-primary group-hover:text-accent transition-colors">
        Algorithm Trainer
      </h3>
    </Link>
  )
}
