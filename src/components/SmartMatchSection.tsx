import type { MatchAlumniCandidate, MatchResult } from '../lib/matching'

interface Props<T extends MatchAlumniCandidate> {
  matches: MatchResult<T>[]
  profilePercent: number
  onViewProfile: (id: string) => void
  onBookCoffee: (id: string) => void
  onEditProfile: () => void
}

const card = 'rounded-2xl border border-line bg-white shadow-[0_2px_8px_#142d4e06]'
const outline =
  'inline-flex min-h-10 items-center justify-center rounded-xl border border-line bg-white px-3 py-2 text-xs font-extrabold text-brand hover:bg-blue-50'
const solid =
  'inline-flex min-h-10 items-center justify-center rounded-xl bg-brand px-3 py-2 text-xs font-extrabold text-white hover:bg-navy'

export function SmartMatchSection<T extends MatchAlumniCandidate>({
  matches,
  profilePercent,
  onViewProfile,
  onBookCoffee,
  onEditProfile,
}: Props<T>) {
  if (!matches.length) return null

  return (
    <section className="mt-6">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold tracking-[-.035em]">Senin İçin Akıllı Eşleşmeler</h2>
          <p className="mt-1 text-sm font-medium text-muted">
            Bölümün, yeteneklerin, ilgi alanların ve kariyer hedeflerine göre önerilen mezunlar.
          </p>
        </div>
        {profilePercent < 100 && (
          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex min-h-9 items-center rounded-lg text-sm font-extrabold text-brand hover:underline"
          >
            Profili tamamla (%{profilePercent}) →
          </button>
        )}
      </div>

      <div className="grid gap-3 min-[520px]:grid-cols-3">
        {matches.map(({ alumni, score, reasons }) => {
          const badgeClass =
            score >= 60
              ? 'bg-emerald-50 text-emerald-800'
              : score >= 30
                ? 'bg-[#eaf2fc] text-[#204f83]'
                : 'bg-amber-50 text-amber-900'

          return (
            <article key={alumni.id} className={`${card} flex min-w-0 flex-col p-4`}>
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate font-extrabold tracking-tight">{alumni.name}</h3>
                  <p className="truncate text-xs font-semibold text-muted">{alumni.title}</p>
                  <p className="truncate text-xs font-extrabold text-brand">{alumni.company}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold ${badgeClass}`}>
                  %{score} Uyum
                </span>
              </div>

              {reasons.length > 0 && (
                <ul className="mb-3 flex flex-wrap gap-1.5">
                  {reasons.map((reason) => (
                    <li
                      key={reason}
                      className="rounded-lg bg-canvas px-2 py-1 text-[11px] font-bold text-navy"
                    >
                      {reason}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
                <button type="button" className={outline} onClick={() => onViewProfile(alumni.id)}>
                  Profili Gör
                </button>
                {alumni.mentor ? (
                  <button type="button" className={solid} onClick={() => onBookCoffee(alumni.id)}>
                    Randevu Seç
                  </button>
                ) : (
                  <span className="inline-flex min-h-10 items-center justify-center rounded-xl bg-slate-100 px-2 text-xs font-bold text-muted">
                    Mezun
                  </span>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}