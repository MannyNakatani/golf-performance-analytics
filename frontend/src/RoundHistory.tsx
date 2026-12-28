import { Pencil, Trash2 } from 'lucide-react'
import type { RoundResponse } from './types'

interface Props {
  rounds: RoundResponse[]
  busy: boolean
  onEdit: (round: RoundResponse) => void
  onDelete: (id: number) => void
}

export default function RoundHistory({ rounds, busy, onEdit, onDelete }: Props) {
  if (!rounds.length) return <p className="panel">No rounds yet. Log a round to get started.</p>
  return (
    <div className="panel overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead><tr>
          {['Date', 'Course', 'Score', 'Par', 'Putts', 'Fairways', 'GIR', 'Penalties', 'Actions'].map(label =>
            <th key={label}>{label}</th>)}
        </tr></thead>
        <tbody>{rounds.map(r =>
          <tr key={r.id} className="border-t border-[#e5ebe6] hover:bg-[#f7faf6]">
            <td className="whitespace-nowrap">{r.date}</td><td className="font-medium">{r.course_name}</td>
            <td className="font-bold">{r.score}</td><td>{r.par}</td><td>{r.putts}</td>
            <td>{r.fairway_hit}/{r.fairways_possible}</td><td>{r.gir}/18</td><td>{r.penalty_strokes}</td>
            <td><div className="flex">
              <button className="size-10 hover:bg-green-100" disabled={busy} aria-label="Edit round" onClick={() => onEdit(r)}><Pencil size={17}/></button>
              <button className="size-10 text-red-700 hover:bg-red-50" disabled={busy} aria-label="Delete round" onClick={() => {
                if (window.confirm(`Delete the round at ${r.course_name} on ${r.date} (score ${r.score})? This cannot be undone.`)) onDelete(r.id)
              }}><Trash2 size={17}/></button>
            </div></td>
          </tr>
        )}</tbody>
      </table>
    </div>
  )
}
