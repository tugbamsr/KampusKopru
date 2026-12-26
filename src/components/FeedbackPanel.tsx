import React, { useState } from 'react'
import { summarizeFeedback, type FeedbackCategory, type FeedbackItem } from '../lib/feedback'

const categoryLabels: Record<FeedbackCategory, string> = {
  mentoring: 'Mentorluk',
  event: 'Etkinlik',
  app: 'Uygulama Deneyimi',
}

type Props = {
  items: FeedbackItem[]
  isAdmin: boolean
  onSubmit: (input: {
    category: FeedbackCategory
    targetId?: string
    targetTitle?: string
    rating: number
    comment: string
  }) => void
  events: { id: string; title: string }[]
  mentors: { id: string; name: string }[]
}

export function FeedbackPanel({ items, isAdmin, onSubmit, events, mentors }: Props) {
  const [category, setCategory] = useState<FeedbackCategory>('app')
  const [targetId, setTargetId] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [filter, setFilter] = useState<'' | FeedbackCategory>('')

  const summary = summarizeFeedback(items)
  const visibleItems = filter ? items.filter((i) => i.category === filter) : items

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const targetTitle =
      category === 'event'
        ? events.find((ev) => ev.id === targetId)?.title
        : category === 'mentoring'
          ? mentors.find((m) => m.id === targetId)?.name
          : 'KampüsKöprü Uygulaması'

    onSubmit({
      category,
      targetId: category === 'app' ? 'app' : targetId || undefined,
      targetTitle,
      rating,
      comment: comment.trim(),
    })
    setComment('')
    setTargetId('')
    setRating(5)
  }

  return (
    <div className="grid gap-6">
      {/* Kullanıcı Geri Bildirim Formu */}
      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]"
      >
        <div>
          <h2 className="text-lg font-extrabold">Deneyimini Puanla</h2>
          <p className="mt-1 text-sm text-muted">
            Mentorluk görüşmesi, etkinlik veya uygulama deneyimini değerlendir.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-extrabold">
            Kategori
            <select
              className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as FeedbackCategory)
                setTargetId('')
              }}
            >
              <option value="app">Uygulama Deneyimi</option>
              <option value="mentoring">Mentorluk</option>
              <option value="event">Etkinlik</option>
            </select>
          </label>

          {category === 'event' && (
            <label className="grid gap-1.5 text-sm font-extrabold">
              Etkinlik Seç
              <select
                className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
              >
                <option value="">Genel etkinlik deneyimi</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>{ev.title}</option>
                ))}
              </select>
            </label>
          )}

          {category === 'mentoring' && (
            <label className="grid gap-1.5 text-sm font-extrabold">
              Mentor Seç
              <select
                className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
              >
                <option value="">Genel mentorluk deneyimi</option>
                {mentors.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="grid gap-1.5">
          <span className="text-sm font-extrabold">Puan ({rating}/5)</span>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`${star} yıldız`}
                aria-pressed={rating === star}
                onClick={() => setRating(star)}
                className={`min-h-11 min-w-11 rounded-xl border text-lg font-bold transition-colors ${
                  star <= rating
                    ? 'border-amber-400 bg-amber-50 text-amber-600'
                    : 'border-line bg-white text-muted'
                }`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        <label className="grid gap-1.5 text-sm font-extrabold">
          Yorumun (isteğe bağlı)
          <textarea
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
            rows={3}
            maxLength={500}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Ne iyiydi, ne geliştirilebilir?"
          />
        </label>

        <button
          type="submit"
          className="inline-flex min-h-11 justify-self-start items-center rounded-xl bg-brand px-5 text-sm font-extrabold text-white hover:bg-navy"
        >
          Geri Bildirimi Gönder
        </button>
      </form>

      {/* Yönetici Memnuniyet Raporu */}
      {isAdmin && (
        <section className="grid gap-4 rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold">Memnuniyet Raporları</h2>
              <p className="text-sm text-muted">
                Toplam {summary.totalCount} değerlendirme · Genel ortalama:{' '}
                <strong>{summary.totalCount ? `${summary.overallAvg.toFixed(1)} / 5` : '—'}</strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['', 'mentoring', 'event', 'app'] as const).map((cat) => (
                <button
                  key={cat || 'all'}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`min-h-9 rounded-lg border px-3 text-xs font-extrabold ${
                    filter === cat ? 'border-brand bg-[#eaf2fc] text-brand' : 'border-line text-muted'
                  }`}
                >
                  {cat ? categoryLabels[cat] : 'Tümü'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {(['mentoring', 'event', 'app'] as FeedbackCategory[]).map((cat) => {
              const stat = summary.byCategory[cat]
              return (
                <div key={cat} className="rounded-xl border border-line bg-canvas p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-muted">
                    {categoryLabels[cat]}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-navy">
                    {stat.count ? `★ ${stat.avg.toFixed(1)}` : '—'}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-muted">{stat.count} değerlendirme</p>
                </div>
              )
            })}
          </div>

          {visibleItems.length ? (
            <div className="divide-y divide-line rounded-xl border border-line">
              {visibleItems.map((item) => (
                <div key={item.id} className="p-3.5 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-extrabold text-navy">
                      {categoryLabels[item.category]}
                      {item.targetTitle ? ` · ${item.targetTitle}` : ''}
                    </span>
                    <span className="font-extrabold text-amber-600">{'★'.repeat(item.rating)} ({item.rating}/5)</span>
                  </div>
                  {item.comment && <p className="mt-1 text-muted">{item.comment}</p>}
                  <p className="mt-1 text-xs text-muted">
                    {item.authorName} ({item.authorRole}) · {item.createdAt}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm font-semibold text-muted">Bu filtrede henüz değerlendirme yok.</p>
          )}
        </section>
      )}
    </div>
  )
}