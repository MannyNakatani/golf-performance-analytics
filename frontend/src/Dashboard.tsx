import { lazy, Suspense } from 'react'
import { RotateCcw, SlidersHorizontal, TrendingUp, Trophy, Flag, Target } from 'lucide-react'
import type { Filters, PerformanceSummaryResponse, PerformanceTrendPoint } from './types'

interface Props {
  courses: string[]
  filters: Filters
  onFilter: (filters?: Filters) => void
  analytics?: { summary: PerformanceSummaryResponse, trends: PerformanceTrendPoint[] }
  failed: boolean
}

const TrendChart = lazy(() => import('./TrendChart'))

function decimal(value: number | null, suffix = '') {
  return value === null ? '—' : value.toFixed(1) + suffix
}

export default function Dashboard({ courses, filters, analytics, failed, onFilter }: Props) {
  const s = analytics?.summary
  const par = s?.average_score_to_par ?? null
  const cards = [
    { label: 'Scoring average', value: decimal(s?.scoring_average ?? null), Icon: TrendingUp },
    { label: 'Best score', value: s?.best_score, Icon: Trophy },
    { label: 'Worst score', value: s?.worst_score, Icon: Flag },
    { label: 'Avg. to par', value: (par && par > 0 ? '+' : '') + decimal(par), Icon: Target },
  ]
  return (
    <>
      <form className="panel grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_auto_auto]"
        onSubmit={event => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          onFilter({
            course_name: String(data.get('course_name')),
            start_date: String(data.get('start_date')),
            end_date: String(data.get('end_date')),
            last_n: String(data.get('last_n')),
          })
        }}>
        <label>Course<select name="course_name" defaultValue={filters.course_name}>
          <option value="">All courses</option>
          {courses.map(course => <option key={course}>{course}</option>)}
        </select></label>
        <label>Start date<input type="date" name="start_date" defaultValue={filters.start_date} /></label>
        <label>End date<input type="date" name="end_date" defaultValue={filters.end_date} /></label>
        <label>Recent rounds<input type="number" min="1" placeholder="All rounds" name="last_n" defaultValue={filters.last_n} /></label>
        <button className="primary"><SlidersHorizontal size={16}/>Apply</button>
        <button type="button" className="secondary" onClick={event => {
          const form = event.currentTarget.form!
          for (const field of form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input,select')) field.value = ''
          onFilter()
        }}><RotateCcw size={15}/>Reset</button>
      </form>
      {!s || !analytics ? !failed && <p role="status">Loading performance…</p> : <>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {cards.map(({ label, value, Icon }, i) =>
            <div key={label} className={'panel ' + (i === 0 ? 'featured' : '')}>
              <div className="flex items-center justify-between gap-1 text-sm font-medium">
                {label}<Icon size={18} className="shrink-0 opacity-75"/>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{value ?? '—'}</p>
            </div>
          )}
        </div>
        <dl className="panel grid grid-cols-2 gap-y-5 sm:grid-cols-5 sm:divide-x sm:divide-[#dce5de]">
          {[
            ['GIR', decimal(s.gir_percentage, '%')], ['Fairways hit', decimal(s.fairway_percentage, '%')],
            ['Avg. putts', decimal(s.average_putts)], ['Avg. penalties', decimal(s.average_penalties)],
            ['Total rounds', s.round_count],
          ].map(([label, value]) => <div key={label} className="sm:text-center">
            <dt className="text-sm text-[#54675e]">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold">{value}</dd>
          </div>)}
        </dl>
        {analytics.trends.length ? <Suspense fallback={<p role="status">Loading chart…</p>}><TrendChart trends={analytics.trends}/></Suspense> :
          <section className="panel py-14 text-center">
            <Flag className="mx-auto mb-3 text-emerald-700"/>
            <h2>{courses.length ? 'No matching rounds' : 'No rounds yet'}</h2>
            <p>{courses.length ? 'Adjust or reset the filters to see your scores.' : 'Log your first round to see your scoring trend.'}</p>
          </section>}
      </>}
    </>
  )
}
