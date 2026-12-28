export interface RoundCreate {
  date: string
  course_name: string
  par: number
  score: number
  putts: number
  fairway_hit: number
  fairways_possible: number
  gir: number
  penalty_strokes: number
}

export interface RoundResponse extends RoundCreate {
  id: number
}

export interface PerformanceSummaryResponse {
  round_count: number
  scoring_average: number | null
  best_score: number | null
  worst_score: number | null
  score_range: number | null
  average_score_to_par: number | null
  average_putts: number | null
  average_penalties: number | null
  total_gir: number | null
  total_fairway_hit: number | null
  total_fairways_possible: number | null
  gir_percentage: number | null
  fairway_percentage: number | null
}

export interface PerformanceTrendPoint {
  round_id: number
  date: string
  course_name: string
  score: number
  score_to_par: number
  putts: number
  gir_percentage: number
  fairway_percentage: number | null
  penalty_strokes: number
  rolling_scoring_average: number
  cumulative_scoring_average: number
}

export interface Filters {
  course_name: string
  start_date: string
  end_date: string
  last_n: string
}

export type PracticeMetric = 'gir_percentage' | 'fairway_percentage' | 'putts' | 'penalty_strokes'

export interface InsightsResponse {
  round_count: number
  comparison_status: 'available' | 'insufficient_data'
  comparisons: {
    metric: PracticeMetric | 'score_to_par'
    latest: number | null
    previous: number | null
    difference: number | null
  }[]
  correlations: {
    metric: PracticeMetric
    observations: number
    coefficient: number | null
    status: 'available' | 'insufficient_data' | 'constant' | 'undefined'
  }[]
  recommendations: string[]
  message: string | null
  methodology: string
}
