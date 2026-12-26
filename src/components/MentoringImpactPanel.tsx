import React, { useMemo, useState } from 'react'
import {
  computeImpactSummary,
  exportImpactCsv,
  type GoalConfidenceLevel,
  type ImpactGoalCategory,
  type MentoringImpactRecord,
} from '../lib/mentoringImpact'

interface MentoringImpactPanelProps {
  role: 'Öğrenci' | 'Mezun' | 'Üniversite Yöneticisi'
  currentUserId: string
  currentUserName: string
  mentorOptions: string[]
  records: MentoringImpactRecord[]
  onAddPreGoal: (input: {
    mentorName: string
    category: ImpactGoalCategory
    preGoal: string
    preConfidence: GoalConfidenceLevel
  }) => void
  onUpdatePostGoal: (
    id: string,
    input: {
      postGoal: string
      postConfidence: GoalConfidenceLevel
      actionCompleted: boolean
      takeawayNote: string
    },
  ) => void
  onAnnounce?: (message: string, error?: boolean) => void
}

const CATEGORIES: ImpactGoalCategory[] = [
  'Kariyer Yönü',
  'CV & Portfolyo',
  'Mülakat Hazırlığı',
  'Teknik / Sektör Becerisi',
  'Ağ & Staj Hedefi',
]

export function MentoringImpactPanel({
  role,
  currentUserId,
  currentUserName,
  mentorOptions,
  records,
  onAddPreGoal,
  onUpdatePostGoal,
  onAnnounce,
}: MentoringImpactPanelProps) {
  const [mentorName, setMentorName] = useState(mentorOptions[0] ?? 'Elif Kaya')
  const [category, setCategory] = useState<ImpactGoalCategory>('Kariyer Yönü')
  const [preGoal, setPreGoal] = useState('')
  const [preConfidence, setPreConfidence] = useState<GoalConfidenceLevel>(2)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [postGoal, setPostGoal] = useState('')
  const [postConfidence, setPostConfidence] = useState<GoalConfidenceLevel>(4)
  const [actionCompleted, setActionCompleted] = useState(true)
  const [takeawayNote, setTakeawayNote] = useState('')

  const visibleRecords = useMemo(() => {
    if (role === 'Öğrenci') {
      return records.filter((r) => r.studentId === currentUserId || r.studentId === 'demo-ogrenci')
    }
    return records
  }, [records, role, currentUserId])

  const summary = useMemo(() => computeImpactSummary(visibleRecords), [visibleRecords])

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = preGoal.trim()
    if (trimmed.length < 8) {
      onAnnounce?.('Lütfen görüşme öncesi hedefin için en az 8 karakter yaz.', true)
      return
    }
    onAddPreGoal({ mentorName, category, preGoal: trimmed, preConfidence })
    setPreGoal('')
    setPreConfidence(2)
  }

  const startEditPost = (rec: MentoringImpactRecord) => {
    setEditingId(rec.id)
    setPostGoal(rec.postGoal ?? '')
    setPostConfidence((rec.postConfidence ?? Math.min(5, rec.preConfidence + 1)) as GoalConfidenceLevel)
    setActionCompleted(rec.actionCompleted)
    setTakeawayNote(rec.takeawayNote ?? '')
  }

  const savePost = (id: string) => {
    const trimmed = postGoal.trim()
    if (trimmed.length < 6) {
      onAnnounce?.('Lütfen görüşme sonrası hedef/çıktı için en az 6 karakter yaz.', true)
      return
    }
    onUpdatePostGoal(id, {
      postGoal: trimmed,
      postConfidence,
      actionCompleted,
      takeawayNote: takeawayNote.trim(),
    })
    setEditingId(null)
  }

  const handleDownloadCsv = () => {
    const csv = exportImpactCsv(visibleRecords)
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'mentorluk-etki-analizi.csv'
    a.click()
    URL.revokeObjectURL(url)
    onAnnounce?.('Mentorluk etki analizi CSV olarak indirildi.')
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold tracking-[-.035em] text-navy">
            Mentorluk Etki Analizi
          </h2>
          <p className="mt-1 text-sm text-muted">
            Görüşme öncesi ve sonrası hedefleri karşılaştırarak mentorluk sürecinin katkısını ölç.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="min-h-11 rounded-xl border border-line bg-white px-4 py-2 text-sm font-extrabold text-brand hover:bg-blue-50"
        >
          CSV İndir
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-canvas p-3.5">
          <span className="text-xs font-bold text-muted">Etki Skoru</span>
          <strong className="mt-1 block text-2xl font-extrabold text-brand">
            {summary.impactScore}/100
          </strong>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-3.5">
          <span className="text-xs font-bold text-muted">Önce → Sonra Güven</span>
          <strong className="mt-1 block text-2xl font-extrabold text-navy">
            {summary.avgPreConfidence} → {summary.avgPostConfidence}
          </strong>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-3.5">
          <span className="text-xs font-bold text-muted">Ortalama Katkı</span>
          <strong className="mt-1 block text-2xl font-extrabold text-emerald-700">
            {summary.avgDelta >= 0 ? `+${summary.avgDelta}` : summary.avgDelta}
          </strong>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-3.5">
          <span className="text-xs font-bold text-muted">Aksiyon Tamamlama</span>
          <strong className="mt-1 block text-2xl font-extrabold text-navy">
            %{summary.actionCompletionRate}
          </strong>
        </div>
      </div>

      {role === 'Öğrenci' && (
        <form onSubmit={handleCreate} className="mt-5 grid gap-3 rounded-xl border border-line bg-canvas p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-navy">
              Görüşme Öncesi Hedef Ekle ({currentUserName})
            </h3>
            <span className="text-xs font-semibold text-muted">1 = Düşük · 5 = Çok Yüksek</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Mentor
              <select
                value={mentorName}
                onChange={(e) => setMentorName(e.target.value)}
                className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm font-semibold"
              >
                {mentorOptions.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Odak Alanı
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ImpactGoalCategory)}
                className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm font-semibold"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Öncesi Özgüven / Netlik
              <select
                value={preConfidence}
                onChange={(e) => setPreConfidence(Number(e.target.value) as GoalConfidenceLevel)}
                className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm font-semibold"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} / 5
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Görüşme Öncesi Hedefin
            <textarea
              rows={2}
              value={preGoal}
              onChange={(e) => setPreGoal(e.target.value)}
              placeholder="Örn. Veri analizi stajı için hangi projeleri öne çıkaracağımı netleştirmek."
              className="rounded-xl border border-line bg-white p-3 text-sm font-medium"
            />
          </label>
          <button
            type="submit"
            className="min-h-11 justify-self-start rounded-xl bg-brand px-4 py-2 text-sm font-extrabold text-white hover:bg-navy"
          >
            Öncesi Hedefi Kaydet
          </button>
        </form>
      )}

      <div className="mt-5 grid gap-3">
        {visibleRecords.map((rec) => {
          const delta =
            typeof rec.postConfidence === 'number' ? rec.postConfidence - rec.preConfidence : null
          const isEditing = editingId === rec.id

          return (
            <article key={rec.id} className="rounded-xl border border-line p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-sm font-extrabold text-navy">{rec.mentorName}</strong>
                  <span className="rounded-full bg-[#eaf2fc] px-2.5 py-0.5 text-xs font-extrabold text-brand">
                    {rec.category}
                  </span>
                  {role !== 'Öğrenci' && (
                    <span className="text-xs font-semibold text-muted">Öğrenci: {rec.studentName}</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {delta !== null && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                        delta >= 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'
                      }`}
                    >
                      Katkı: {delta >= 0 ? `+${delta}` : delta}
                    </span>
                  )}
                  <span className="text-xs font-semibold text-muted">{rec.updatedAt}</span>
                </div>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-canvas p-3">
                  <p className="text-xs font-extrabold text-muted">Görüşme Öncesi ({rec.preConfidence}/5)</p>
                  <p className="mt-1 text-sm text-navy">{rec.preGoal}</p>
                </div>
                <div className="rounded-lg bg-[#f3f8ff] p-3">
                  <p className="text-xs font-extrabold text-brand">
                    Görüşme Sonrası {typeof rec.postConfidence === 'number' ? `(${rec.postConfidence}/5)` : '(Bekleniyor)'}
                  </p>
                  <p className="mt-1 text-sm text-navy">
                    {rec.postGoal ?? 'Görüşme tamamlandığında yeni hedefini ve çıktını ekle.'}
                  </p>
                </div>
              </div>

              {rec.takeawayNote && (
                <p className="mt-2 text-xs font-semibold text-muted">Çıktı Notu: {rec.takeawayNote}</p>
              )}

              {role === 'Öğrenci' && !isEditing && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => startEditPost(rec)}
                    className="min-h-10 rounded-xl border border-line px-3 py-1.5 text-xs font-extrabold text-brand hover:bg-blue-50"
                  >
                    {rec.postGoal ? 'Sonrası Hedefi Güncelle' : 'Görüşme Sonrası Hedef Gir'}
                  </button>
                  <span className="text-xs font-bold text-muted">
                    Aksiyon: {rec.actionCompleted ? 'Tamamlandı' : 'Devam Ediyor'}
                  </span>
                </div>
              )}

              {isEditing && (
                <div className="mt-3 grid gap-3 rounded-xl border border-line bg-canvas p-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="grid gap-1 text-xs font-extrabold text-navy">
                      Sonrası Özgüven / Netlik
                      <select
                        value={postConfidence}
                        onChange={(e) => setPostConfidence(Number(e.target.value) as GoalConfidenceLevel)}
                        className="min-h-10 rounded-xl border border-line bg-white px-3 text-sm font-semibold"
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n} / 5
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex items-end gap-2 pb-2 text-xs font-extrabold text-navy">
                      <input
                        type="checkbox"
                        checked={actionCompleted}
                        onChange={(e) => setActionCompleted(e.target.checked)}
                      />
                      Görüşmede çıkan aksiyon tamamlandı
                    </label>
                  </div>
                  <label className="grid gap-1 text-xs font-extrabold text-navy">
                    Görüşme Sonrası Hedef / Çıktı
                    <textarea
                      rows={2}
                      value={postGoal}
                      onChange={(e) => setPostGoal(e.target.value)}
                      className="rounded-xl border border-line bg-white p-2.5 text-sm"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-extrabold text-navy">
                    Kısa Not
                    <input
                      value={takeawayNote}
                      onChange={(e) => setTakeawayNote(e.target.value)}
                      placeholder="Örn. Portfolyoya 2 metrik eklendi."
                      className="min-h-10 rounded-xl border border-line bg-white px-3 text-sm"
                    />
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => savePost(rec.id)}
                      className="min-h-10 rounded-xl bg-brand px-4 text-xs font-extrabold text-white hover:bg-navy"
                    >
                      Kaydet
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="min-h-10 rounded-xl border border-line bg-white px-4 text-xs font-extrabold text-muted"
                    >
                      Vazgeç
                    </button>
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}