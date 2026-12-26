import React, { useEffect, useMemo, useState } from 'react'
import {
  evaluateInterviewAnswer,
  loadInterviewHistory,
  ROLE_INTERVIEW_BANKS,
  saveInterviewHistory,
  type InterviewEvaluation,
  type InterviewSessionRecord,
} from '../lib/interviewSimulation'

type Props = {
  studentDepartment?: string
  studentSkills?: string
  onAnnounce?: (msg: string, error?: boolean) => void
}

export function InterviewSimulationPanel({
  studentDepartment,
  studentSkills,
  onAnnounce,
}: Props) {
  const [roleId, setRoleId] = useState(ROLE_INTERVIEW_BANKS[0].roleId)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [showHint, setShowHint] = useState(false)
  const [evaluation, setEvaluation] = useState<InterviewEvaluation | null>(null)
  const [history, setHistory] = useState<InterviewSessionRecord[]>(() =>
    loadInterviewHistory(),
  )

  useEffect(() => {
    saveInterviewHistory(history)
  }, [history])

  const bank = useMemo(
    () =>
      ROLE_INTERVIEW_BANKS.find((b) => b.roleId === roleId) ??
      ROLE_INTERVIEW_BANKS[0],
    [roleId],
  )

  const currentQuestion = bank.questions[questionIndex] ?? bank.questions[0]

  const averageScore = useMemo(() => {
    if (!history.length) return null
    const total = history.reduce((sum, item) => sum + item.score, 0)
    return Math.round(total / history.length)
  }, [history])

  const handleRoleChange = (nextRoleId: string) => {
    setRoleId(nextRoleId)
    setQuestionIndex(0)
    setAnswer('')
    setEvaluation(null)
    setShowHint(false)
  }

  const handleEvaluate = (e: React.FormEvent) => {
    e.preventDefault()
    if (answer.trim().length < 10) {
      onAnnounce?.('Lütfen mülakat yanıtı için en az 10 karakter yaz.', true)
      return
    }
    const result = evaluateInterviewAnswer(currentQuestion, answer)
    setEvaluation(result)

    const record: InterviewSessionRecord = {
      id: `iv-${Date.now()}`,
      roleId: bank.roleId,
      roleTitle: bank.roleTitle,
      questionId: currentQuestion.id,
      questionText: currentQuestion.question,
      answer: answer.trim(),
      score: result.score,
      createdAt: new Date().toLocaleDateString('tr-TR'),
    }
    setHistory((prev) => [record, ...prev])
    onAnnounce?.(`Mülakat yanıtın değerlendirildi: %${result.score} puan.`)
  }

  const handleNextQuestion = () => {
    setQuestionIndex((prev) => (prev + 1) % bank.questions.length)
    setAnswer('')
    setEvaluation(null)
    setShowHint(false)
  }

  return (
    <section className="grid gap-5 rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex rounded-full bg-[#e8f1fc] px-2.5 py-1 text-xs font-extrabold text-brand">
            Mülakat Simülasyonu
          </span>
          <h2 className="mt-2 text-xl font-extrabold tracking-tight text-navy">
            Role Göre Mülakat Pratiği & Geri Bildirim
          </h2>
          <p className="mt-1 text-sm text-muted">
            Hedeflediğin mesleği seç, soruyu STAR yaklaşımıyla yanıtla ve anında gelişim önerileri al.
            {studentDepartment ? ` · Bölüm: ${studentDepartment}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          {averageScore !== null && (
            <div className="rounded-xl border border-line bg-canvas px-3.5 py-2 text-right">
              <span className="block text-[11px] font-extrabold uppercase text-muted">
                Ortalama Skor
              </span>
              <strong className="text-lg font-extrabold text-brand">%{averageScore}</strong>
            </div>
          )}

          <label className="grid min-w-[240px] gap-1.5 text-sm font-extrabold text-navy">
            Hedef Meslek
            <select
              className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-navy"
              value={roleId}
              onChange={(e) => handleRoleChange(e.target.value)}
            >
              {ROLE_INTERVIEW_BANKS.map((item) => (
                <option key={item.roleId} value={item.roleId}>
                  {item.roleTitle}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Soru Seçici */}
      <div className="flex flex-wrap gap-2">
        {bank.questions.map((q, idx) => (
          <button
            key={q.id}
            type="button"
            onClick={() => {
              setQuestionIndex(idx)
              setEvaluation(null)
              setShowHint(false)
            }}
            className={`min-h-10 rounded-xl border px-3 text-xs font-extrabold transition-colors ${
              idx === questionIndex
                ? 'border-brand bg-[#e8f1fc] text-brand'
                : 'border-line bg-canvas text-muted hover:text-navy'
            }`}
          >
            Soru {idx + 1} · {q.category}
          </button>
        ))}
      </div>

      {/* Aktif Soru ve Yanıt Formu */}
      <form onSubmit={handleEvaluate} className="grid gap-4 rounded-xl border border-line bg-canvas p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-brand">
              {currentQuestion.category}
            </span>
            <h3 className="mt-1 text-base font-extrabold text-navy">
              {currentQuestion.question}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="min-h-9 rounded-lg border border-line bg-white px-3 text-xs font-extrabold text-brand hover:bg-blue-50"
          >
            {showHint ? 'İpucunu Gizle' : 'İpucu Göster'}
          </button>
        </div>

        {showHint && (
          <p className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-950">
            İpucu: {currentQuestion.hint}
          </p>
        )}

        <label className="grid gap-1.5 text-sm font-extrabold text-navy">
          Yanıtın
          <textarea
            className="min-h-32 w-full rounded-xl border border-line bg-white p-3 text-sm text-navy placeholder:text-muted"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            maxLength={1500}
            placeholder="Durumu kısaca özetle, aldığın aksiyonu anlat ve mümkünse somut bir sonuç/metrik paylaş..."
          />
          <span className="flex flex-wrap justify-between gap-2 text-xs font-semibold text-muted">
            <span>{answer.trim() ? answer.trim().split(/\s+/).length : 0} kelime</span>
            {studentSkills ? <span>Profil becerilerin: {studentSkills}</span> : null}
          </span>
        </label>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 text-sm font-extrabold text-white hover:bg-navy"
          >
            Yanıtı Değerlendir
          </button>
          <button
            type="button"
            onClick={handleNextQuestion}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-4 text-sm font-extrabold text-brand hover:bg-blue-50"
          >
            Sonraki Soru
          </button>
        </div>
      </form>

      {/* Değerlendirme Sonucu */}
      {evaluation && (
        <div className="grid gap-4 rounded-xl border border-line bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <div>
              <span className="text-xs font-extrabold uppercase text-muted">
                Değerlendirme Skoru
              </span>
              <p className="text-3xl font-extrabold text-brand">%{evaluation.score}</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-extrabold">
              <span className={`rounded-full px-2.5 py-1 ${evaluation.starChecks.situation ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                {evaluation.starChecks.situation ? '✓' : '○'} Durum
              </span>
              <span className={`rounded-full px-2.5 py-1 ${evaluation.starChecks.action ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                {evaluation.starChecks.action ? '✓' : '○'} Eylem
              </span>
              <span className={`rounded-full px-2.5 py-1 ${evaluation.starChecks.result ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                {evaluation.starChecks.result ? '✓' : '○'} Sonuç
              </span>
              <span className={`rounded-full px-2.5 py-1 ${evaluation.starChecks.metrics ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                {evaluation.starChecks.metrics ? '✓' : '○'} Metrik
              </span>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5">
              <h4 className="text-sm font-extrabold text-emerald-900">Güçlü Yönler</h4>
              <ul className="mt-2 grid gap-1.5 text-sm text-emerald-950">
                {evaluation.strengths.map((s) => (
                  <li key={s}>• {s}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-200/90 bg-amber-50/60 p-3.5">
              <h4 className="text-sm font-extrabold text-amber-950">Gelişim Önerileri</h4>
              <ul className="mt-2 grid gap-1.5 text-sm text-amber-950">
                {evaluation.improvements.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Geçmiş Pratikler */}
      {history.length > 0 && (
        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-navy">
              Son Mülakat Denemeleri ({history.length})
            </h3>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="text-xs font-extrabold text-muted hover:text-navy"
            >
              Geçmişi Temizle
            </button>
          </div>
          <div className="divide-y divide-line rounded-xl border border-line">
            {history.slice(0, 4).map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold text-navy">{item.questionText}</p>
                  <p className="text-xs text-muted">
                    {item.roleTitle} · {item.createdAt}
                  </p>
                </div>
                <span className="rounded-full bg-[#e8f1fc] px-2.5 py-1 text-xs font-extrabold text-brand">
                  %{item.score}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}