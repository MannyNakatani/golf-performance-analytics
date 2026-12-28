import { Lightbulb } from 'lucide-react'
import type { InsightsResponse } from './types'

const labels = {
  score_to_par: 'Score to par',
  putts: 'Putts',
  gir_percentage: 'Greens in regulation',
  fairway_percentage: 'Fairways hit',
  penalty_strokes: 'Penalty strokes',
}

const reasons = {
  insufficient_data: 'Needs 10 pairs',
  constant: 'No variation',
  undefined: 'Undefined',
  available: '',
}

function format(value: number | null, unit = '', signed = false) {
  if (value === null) return '—'
  return (signed && value > 0 ? '+' : '') + value.toFixed(2) + unit
}

export default function Insights({ data }: { data?: InsightsResponse }) {
  if (!data) return <p role="status">Loading insights…</p>
  return (
    <>
      <section>
        <h2>Recent performance</h2>
        <p className="mb-4 text-sm text-[#54675e]">
          Latest five rounds vs. previous five across all courses · {data.round_count} rounds logged
        </p>
        {data.comparison_status === 'insufficient_data' ?
          <p className="panel" role="status">Comparisons unlock at 10 rounds.</p> :
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {data.comparisons.map(({ metric, latest, previous, difference }) => {
                const percentage = metric.endsWith('_percentage')
                const improved = difference !== null && (percentage ? difference > 0 : difference < 0)
                const unit = percentage ? '%' : ''
                return (
                  <article key={metric} className="panel flex flex-col">
                    <h3 className="mb-auto text-sm font-medium">{labels[metric]}</h3>
                    <strong className="mt-3 text-2xl">{format(latest, unit, metric === 'score_to_par')}</strong>
                    <span className="text-sm text-[#54675e]">Previous {format(previous, unit, metric === 'score_to_par')}</span>
                    <span className={'mt-3 text-sm font-semibold ' + (!difference ? '' : improved ? 'text-emerald-700' : 'text-amber-800')}>
                      Change {format(difference, percentage ? ' pp' : '', true)}
                    </span>
                  </article>
                )
              })}
            </div>
            <p className="mt-2 text-xs text-[#54675e]">Changes are latest minus previous. Percentages change in percentage points (pp). Fairways use total hits divided by total opportunities. A dash means no comparable value.</p>
          </>}
      </section>
      <div className="grid gap-5 xl:grid-cols-[3fr_2fr]">
        <section className="panel">
          <h2>Correlation with score to par</h2>
          <p className="mt-1 text-sm text-[#54675e]">Negative values link higher metric values with lower scores relative to par. Positive values link them with higher scores.</p>
          <div className="mt-5 flex justify-between text-xs text-[#54675e]"><span>−1</span><span>0</span><span>+1</span></div>
          {data.correlations.map(({ metric, observations, coefficient, status }) =>
            <div key={metric} className="mt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-1 text-sm">
                <span>{labels[metric]} <small>(n = {observations})</small></span>
                <strong>{coefficient === null ? reasons[status] : 'r = ' + format(coefficient, '', true)}</strong>
              </div>
              <div aria-hidden="true" className="relative mt-2 h-3 rounded-full bg-[#edf1ec]">
                {coefficient !== null && <div
                  className={'absolute h-full rounded-full ' + (coefficient < 0 ? 'bg-emerald-700' : 'bg-amber-600')}
                  style={{ width: Math.abs(coefficient) * 50 + '%', left: 50 + Math.min(coefficient, 0) * 50 + '%' }} />}
                <div className="absolute -inset-y-1 left-1/2 w-px bg-[#597266]" />
              </div>
            </div>
          )}
        </section>
        <section className="panel">
          <h2 className="flex items-center gap-2"><Lightbulb size={20}/>Practice priorities</h2>
          {data.message ? <p className="mt-4 text-sm">{data.message}</p> :
            <ul className="mt-2 divide-y divide-[#dfe6dd]">
              {data.recommendations.map(tip => <li key={tip} className="py-3 text-sm leading-relaxed">{tip}</li>)}
            </ul>}
        </section>
      </div>
      <section className="panel">
        <h2>How to read these insights</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#54675e]">{data.methodology}</p>
      </section>
    </>
  )
}
