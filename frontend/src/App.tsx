import { useEffect, useState } from 'react'
import { Flag, History, LayoutDashboard, Lightbulb, Plus, SquarePen } from 'lucide-react'
import Insights from './Insights'
import { deleteRound, getAnalytics, getHealth, getInsights, getRounds, saveRound } from './api'
import type { Filters, InsightsResponse, RoundResponse } from './types'
import Dashboard from './Dashboard'
import RoundForm from './RoundForm'
import RoundHistory from './RoundHistory'

const pages = { Dashboard: LayoutDashboard, Insights: Lightbulb, 'Round History': History, 'Log Round': SquarePen }
type Page = keyof typeof pages
const defaults: Filters = { course_name: '', start_date: '', end_date: '', last_n: '' }

export default function App() {
  const [page, setPage] = useState<Page>('Dashboard')
  const [editing, setEditing] = useState<RoundResponse>()
  const [connection, setConnection] = useState('Checking connection…')
  const [version, setVersion] = useState(0)
  const [rounds, setRounds] = useState<RoundResponse[]>()
  const [filters, setFilters] = useState(defaults)
  const [analytics, setAnalytics] = useState<Awaited<ReturnType<typeof getAnalytics>>>()
  const [historyError, setHistoryError] = useState('')
  const [insights, setInsights] = useState<InsightsResponse>()
  const [insightsError, setInsightsError] = useState('')
  const [analyticsError, setAnalyticsError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    getInsights(signal).then(data => {
      if (!signal.aborted) setInsights(data)
    }).catch(error => {
      if (!signal.aborted) setInsightsError(error.message)
    })
    getHealth(signal).then(() => {
      if (!signal.aborted) setConnection('Connected')
    }).catch(() => {
      if (!signal.aborted) setConnection('Connection error')
    })
    getRounds(signal).then(data => {
      if (!signal.aborted) setRounds(data.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id))
    }).catch(error => {
      if (!signal.aborted) setHistoryError(error.message)
    })
    return () => controller.abort()
  }, [version])

  useEffect(() => {
    const controller = new AbortController()
    getAnalytics(filters, controller.signal).then(data => {
      if (!controller.signal.aborted) setAnalytics(data)
    }).catch(error => {
      if (!controller.signal.aborted) setAnalyticsError(error.message)
    })
    return () => controller.abort()
  }, [filters, version])

  function refresh() {
    setConnection('Checking connection…')
    setRounds(undefined)
    setInsights(undefined)
    setInsightsError('')
    setAnalytics(undefined)
    setHistoryError('')
    setAnalyticsError('')
    setVersion(v => v + 1)
  }

  function navigate(next: Page, round?: RoundResponse) {
    setPage(next)
    setEditing(round)
    setActionError('')
    window.scrollTo(0, 0)
  }

  async function mutate(action: () => Promise<unknown>) {
    setBusy(true)
    setActionError('')
    try {
      await action()
      setFilters(defaults)
      navigate('Round History')
      refresh()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not update rounds.')
    } finally {
      setBusy(false)
    }
  }

  const courses = [...new Set(rounds?.map(r => r.course_name))].sort()
  const error = page === 'Insights' ? insightsError : historyError || (page === 'Dashboard' && analyticsError)
  const logging = page === 'Log Round'

  return (
    <div className="min-h-dvh lg:flex">
      <aside className="flex flex-col bg-[#103d30] text-white lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:shrink-0">
        <div className="flex items-center gap-3 px-5 py-4 lg:py-9">
          <span className="rounded-xl bg-[#c5ed93] p-2.5 text-[#103d30]"><Flag fill="currentColor" /></span>
          <div><strong className="text-xl tracking-tight">Golf Stats</strong>
            <p className="text-xs text-emerald-100/75">Performance Analytics</p></div>
        </div>
        <nav className="grid grid-cols-4 gap-1 p-2 lg:grid-cols-1 lg:gap-2 lg:p-4">
          {Object.entries(pages).map(([name, Icon]) =>
            <button key={name} disabled={busy} aria-current={page === name ? 'page' : undefined}
              onClick={() => navigate(name as Page)}
              className="flex-col py-3 text-xs hover:bg-white/10 aria-[current=page]:bg-white/15 sm:flex-row sm:text-sm lg:justify-start lg:px-4">
              <Icon size={18} />{name}
            </button>
          )}
        </nav>
        <div role="status" className="flex flex-wrap items-center gap-2 border-white/15 px-5 pb-3 text-xs lg:mt-auto lg:border-t lg:py-6">
          <span className={'size-2 rounded-full ' + (connection === 'Connected' ? 'bg-lime-300' :
            connection === 'Connection error' ? 'bg-red-400' : 'bg-amber-300')} />
          API · {connection}
          {connection === 'Connection error' && <button onClick={refresh} className="underline">Retry connection</button>}
        </div>
      </aside>
      <main className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 p-4 sm:p-8 xl:p-10">
        <header className="flex items-center justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{editing ? 'Edit Round' : page}</h1>
          {!logging && <button className="primary" disabled={busy} onClick={() => navigate('Log Round')}><Plus size={18}/>Log Round</button>}
        </header>
        {actionError && <p role="alert">{actionError}</p>}
        {error && <div role="alert">Could not load data. {error} <button className="underline" onClick={refresh}>Retry</button></div>}
        {logging ? <RoundForm key={editing?.id ?? 'new'} round={editing} courses={courses} busy={busy}
          onCancel={() => navigate(editing ? 'Round History' : 'Dashboard')}
          onSave={round => mutate(() => saveRound(round, editing?.id))} />
          : page === 'Insights' ? !insightsError && <Insights data={insights} />
          : !rounds ? !historyError && <p role="status">Loading rounds…</p>
          : page === 'Dashboard' ?
            <Dashboard courses={courses} analytics={analytics} failed={!!analyticsError}
              filters={filters} onFilter={next => {
                setAnalytics(undefined)
                setAnalyticsError('')
                setFilters(next ?? { ...defaults })
              }} />
          : <RoundHistory rounds={rounds} busy={busy}
              onEdit={round => navigate('Log Round', round)}
              onDelete={id => mutate(() => deleteRound(id))} />}
      </main>
    </div>
  )
}
