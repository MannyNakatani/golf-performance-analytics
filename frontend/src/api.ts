import type { Filters, InsightsResponse, PerformanceSummaryResponse, PerformanceTrendPoint, RoundCreate, RoundResponse } from './types'

const apiBaseUrl = import.meta.env.PROD
  ? ''
  : (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').trim().replace(/\/+$/, '')

export interface HealthResponse {
  status: 'healthy'
  service: 'golf-performance-api'
}

export async function getHealth(signal: AbortSignal): Promise<HealthResponse> {
  const response = await fetch(`${apiBaseUrl}/api/v1/health`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error(`The API returned HTTP ${response.status}.`)
  }

  const body: Partial<HealthResponse> | null = await response.json()

  if (body?.status !== 'healthy' || body.service !== 'golf-performance-api') {
    throw new Error('The API returned an unexpected health response.')
  }

  return { status: body.status, service: body.service }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const timeout = AbortSignal.timeout(15000)
  const response = await fetch(apiBaseUrl + '/api/v1/' + path, {
    ...options,
    cache: 'no-store',
    signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout,
  })
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    const detail = error?.detail
    if (Array.isArray(detail)) {
      throw new Error(detail.map(item => item.msg).join(' '))
    }
    throw new Error(detail || 'API request failed (HTTP ' + response.status + ').')
  }
  return response.status === 204 ? undefined as T : response.json()
}

export function getInsights(signal: AbortSignal) {
  return request<InsightsResponse>('analytics/insights', { signal })
}

export function getRounds(signal: AbortSignal) {
  return request<RoundResponse[]>('rounds', { signal })
}

export async function getAnalytics(filters: Filters, signal: AbortSignal) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value) query.set(key, value)
  }
  const [summary, trends] = await Promise.all([
    request<PerformanceSummaryResponse>('analytics/summary?' + query, { signal }),
    request<PerformanceTrendPoint[]>('analytics/trends?' + query, { signal }),
  ])
  return { summary, trends }
}

export function saveRound(round: RoundCreate, id?: number) {
  return request<RoundResponse>(id === undefined ? 'rounds' : 'rounds/' + id, {
    method: id === undefined ? 'POST' : 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(round),
  })
}

export function deleteRound(id: number) {
  return request<void>('rounds/' + id, { method: 'DELETE' })
}
