export type FeedbackCategory = 'mentoring' | 'event' | 'app'

export type FeedbackItem = {
  id: string
  category: FeedbackCategory
  targetId?: string
  targetTitle?: string
  rating: number // 1..5
  comment: string
  authorId: string
  authorName: string
  authorRole: string
  createdAt: string
}

const STORAGE_KEY = 'kampuskopru-feedback-v1'

export function loadFeedback(): FeedbackItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveFeedback(list: FeedbackItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // storage unavailable
  }
}

export function summarizeFeedback(items: FeedbackItem[]) {
  const byCategory: Record<FeedbackCategory, { count: number; avg: number }> = {
    mentoring: { count: 0, avg: 0 },
    event: { count: 0, avg: 0 },
    app: { count: 0, avg: 0 },
  }

  for (const cat of ['mentoring', 'event', 'app'] as FeedbackCategory[]) {
    const subset = items.filter((i) => i.category === cat)
    const count = subset.length
    const avg = count ? subset.reduce((s, x) => s + x.rating, 0) / count : 0
    byCategory[cat] = { count, avg }
  }

  const totalCount = items.length
  const overallAvg = totalCount
    ? items.reduce((s, x) => s + x.rating, 0) / totalCount
    : 0

  return { totalCount, overallAvg, byCategory }
}