export interface DashboardData {
  population: { ACTIVE_BATCHES: number; LIVE_CHICKENS: number; TOTAL_MORTALITY: number };
  feed: { FEED_TODAY: number; FEED_COST_TODAY: number };
  sales: { SALES_TODAY: number };
  expenses: { EXPENSES_MONTH: number };
}
