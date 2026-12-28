import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { PerformanceTrendPoint } from './types'

const series = [
  { key: 'score', name: 'Score', color: '#167452' },
  { key: 'rolling_scoring_average', name: '5-round average', color: '#cb701b' },
  { key: 'cumulative_scoring_average', name: 'Cumulative average', color: '#5277be' },
] as const

export default function TrendChart({ trends }: { trends: PerformanceTrendPoint[] }) {
  const [hidden, setHidden] = useState<string[]>([])
  return (
    <section className="panel">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2>Scoring trend</h2>
        <div className="flex flex-wrap gap-3 text-xs">
          {series.map(({ key, color, name }) =>
            <button key={key} aria-pressed={!hidden.includes(key)}
              disabled={hidden.length === 2 && !hidden.includes(key)}
              className="aria-[pressed=false]:line-through aria-[pressed=false]:opacity-50"
              onClick={() => setHidden(hidden.includes(key) ? hidden.filter(k => k !== key) : [...hidden, key])}>
              <span className="h-0.5 w-5" style={{ background: color }} />{name}
            </button>
          )}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={trends} margin={{ top: 10, right: 20, bottom: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#dde5df" />
          <XAxis dataKey="date" tickFormatter={date => date.slice(5).replace('-', '/')}
            minTickGap={28} tickMargin={10} axisLine={false} tickLine={false} fontSize={12} />
          <YAxis width={38} domain={['dataMin - 2', 'dataMax + 2']} allowDecimals={false}
            axisLine={false} tickLine={false} fontSize={12} />
          <Tooltip labelFormatter={(date, points) => date + ' · ' + (points[0]?.payload.course_name ?? '')}
            contentStyle={{ borderRadius: 12, fontSize: 13 }} />
          {series.map(({ key, color, name }) =>
            <Line key={key} dataKey={key} name={name} stroke={color} strokeWidth={2.5}
              strokeDasharray={key === 'cumulative_scoring_average' ? '6 4' : undefined}
              hide={hidden.includes(key)} isAnimationActive={false}
              dot={trends.length === 1 || (key === 'score' && trends.length < 60)} activeDot={{ r: 5 }} />
          )}
        </LineChart>
      </ResponsiveContainer>
    </section>
  )
}
