import { useState } from 'react'
import type { RoundCreate, RoundResponse } from './types'

interface Props {
  round?: RoundResponse
  courses: string[]
  busy: boolean
  onSave: (round: RoundCreate) => void
  onCancel: () => void
}

const fields = [
  ['par', 'Course par', 1],
  ['score', 'Score', 1],
  ['putts', 'Putts', 0],
  ['penalty_strokes', 'Penalty strokes', 0],
  ['fairways_possible', 'Fairways possible', 0, 18],
  ['fairway_hit', 'Fairways hit', 0, 18],
  ['gir', 'Greens in regulation', 0, 18],
] as const

export default function RoundForm({ round, courses, busy, onSave, onCancel }: Props) {
  const [error, setError] = useState('')
  return (
    <form className="panel max-w-3xl" onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const values = {
        date: String(data.get('date')),
        course_name: String(data.get('course_name')).trim(),
        par: Number(data.get('par')),
        score: Number(data.get('score')),
        putts: Number(data.get('putts')),
        penalty_strokes: Number(data.get('penalty_strokes')),
        fairway_hit: Number(data.get('fairway_hit')),
        fairways_possible: Number(data.get('fairways_possible')),
        gir: Number(data.get('gir')),
      }
      if (!values.course_name) return setError('Enter a course name.')
      if (values.fairway_hit > values.fairways_possible) return setError('Fairways hit cannot exceed fairways possible.')
      setError('')
      onSave(values)
    }}>
      <fieldset disabled={busy} className="grid gap-5 sm:grid-cols-2">
        <label>Date played<input required type="date" name="date" defaultValue={round?.date}/></label>
        <label>Course name<input required name="course_name" list="courses" defaultValue={round?.course_name}/></label>
        <datalist id="courses">{courses.map(course => <option key={course} value={course}/>)}</datalist>
        {fields.map(([key, label, min, max]) => <label key={key}>{label}
          <input required type="number" min={min} max={max} name={key} defaultValue={round?.[key]}/>
        </label>)}
      </fieldset>
      {error && <p role="alert" className="mt-4">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" disabled={busy} onClick={onCancel} className="secondary">Cancel</button>
        <button disabled={busy} className="primary">{busy ? 'Saving…' : round ? 'Save changes' : 'Save round'}</button>
      </div>
    </form>
  )
}
