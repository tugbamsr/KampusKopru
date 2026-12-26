import React from 'react'

export interface ProfileCompletionCriterion {
  id: 'photo' | 'department' | 'skills' | 'experience' | 'interests'
  label: string
  weight: number
  done: boolean
  fieldName: string
}

interface Props {
  criteria: ProfileCompletionCriterion[]
  onFocusField?: (fieldName: string) => void
}

export function ProfileCompletionCard({ criteria, onFocusField }: Props) {
  const totalWeight = criteria.reduce((sum, c) => sum + c.weight, 0) || 100
  const completedWeight = criteria.reduce((sum, c) => (c.done ? sum + c.weight : sum), 0)
  const percentage = Math.round((completedWeight / totalWeight) * 100)
  const missing = criteria.filter((c) => !c.done)

  return (
    <section
      aria-label="Profil tamamlama durumu"
      className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-navy">Profil Tamamlama Oranı</h2>
          <p className="mt-0.5 text-sm font-medium text-muted">
            {percentage === 100
              ? 'Profilin eksiksiz görünüyor; mezunlar ve fırsatlar seni daha kolay bulur.'
              : `${missing.length} alan eksik. Tamamlayarak görünürlüğünü artır.`}
          </p>
        </div>
        <span className="rounded-full bg-[#e8f1fc] px-3.5 py-1.5 text-lg font-extrabold text-brand">
          %{percentage}
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Profil tamamlama yüzdesi"
        className="mt-4 h-3 w-full overflow-hidden rounded-full bg-canvas ring-1 ring-line"
      >
        <div
          className="h-full rounded-full bg-brand transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {criteria.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => onFocusField?.(c.fieldName)}
              className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-extrabold transition-colors ${
                c.done
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                  : 'border-line bg-canvas text-navy hover:border-brand/50 hover:bg-blue-50/60'
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`grid size-5 place-items-center rounded-full text-[11px] ${
                    c.done ? 'bg-emerald-600 text-white' : 'bg-white text-muted ring-1 ring-line'
                  }`}
                >
                  {c.done ? '✓' : '•'}
                </span>
                {c.label}
              </span>
              <span className="opacity-80">%{c.weight}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}