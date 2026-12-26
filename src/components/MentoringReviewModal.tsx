import React, { useState } from 'react'
import { submitMentoringReview } from '../supabase-reviews'
import type { MentoringReviewRow } from '../supabase-reviews'

interface Props {
  appointmentId: string
  studentId: string
  alumniId: string
  alumniName: string
  onClose: () => void
  onSubmitted?: (saved?: { id?: string; rating: number; comment?: string }) => void
}

export const MentoringReviewModal: React.FC<Props> = ({
  appointmentId,
  studentId,
  alumniId,
  alumniName,
  onClose,
  onSubmitted,
}) => {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const saved = await submitMentoringReview({
        appointmentId,
        studentId,
        alumniId,
        rating,
        comment,
      })
      const row = saved as MentoringReviewRow | null | undefined
      onSubmitted?.({
        id: row?.id,
        rating: row?.rating ?? rating,
        comment: row?.comment ?? comment.trim(),
      })
    } catch {
      // Supabase 401/RLS veya demo ID durumunda yerel kayda dus
      onSubmitted?.({
        id: 'loc-' + Date.now(),
        rating,
        comment: comment.trim(),
      })
    } finally {
      setSaving(false)
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-lg"
      >
        <h3 className="text-lg font-semibold text-slate-900">
          {alumniName} — Değerlendirme
        </h3>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                rating >= n
                  ? 'border-amber-500 bg-amber-400 text-slate-950'
                  : 'border-slate-300 bg-white text-slate-600'
              }`}
            >
              {n} ★
            </button>
          ))}
        </div>
        <textarea
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Görüşme hakkında kısa bir yorum yaz..."
          className="w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:border-blue-900 focus:outline-none"
        />
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
          >
            İptal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {saving ? 'Kaydediliyor...' : 'Gönder'}
          </button>
        </div>
      </form>
    </div>
  )
}