import { useMemo, useState } from 'react'
import type { EndorsableSkill, SkillEndorsement } from '../lib/skillEndorsements'

const DEFAULT_SKILLS: EndorsableSkill[] = [
  'Excel',
  'Python',
  'Proje Yönetimi',
  'İletişim',
  'SQL',
  'Veri Analizi',
]

interface Props {
  targetUserId: string
  targetUserName: string
  currentUserId: string
  currentUserName: string
  currentUserRole: 'Öğrenci' | 'Mezun' | 'Üniversite Yöneticisi'
  currentUserCompany?: string
  endorsements: SkillEndorsement[]
  onToggleEndorse: (input: {
    skill: EndorsableSkill
    workContext: string
    note?: string
  }) => void
  onUpsertEndorse?: (input: {
    skill: EndorsableSkill
    workContext: string
    note?: string
  }) => void
}

export function SkillEndorsementsPanel({
  targetUserId,
  targetUserName,
  currentUserId,
  currentUserName,
  currentUserRole,
  currentUserCompany,
  endorsements,
  onToggleEndorse,
  onUpsertEndorse,
}: Props) {
  const [selectedSkill, setSelectedSkill] = useState<EndorsableSkill>('Excel')
  const [workContext, setWorkContext] = useState('Proje Ekibi')
  const [note, setNote] = useState('')

  const canEndorse =
    (currentUserRole === 'Mezun' || currentUserRole === 'Üniversite Yöneticisi') &&
    currentUserId !== targetUserId

  const grouped = useMemo(() => {
    const map = new Map<EndorsableSkill, SkillEndorsement[]>()
    for (const skill of DEFAULT_SKILLS) map.set(skill, [])
    for (const item of endorsements) {
      if (item.targetUserId !== targetUserId) continue
      const list = map.get(item.skill) ?? []
      list.push(item)
      map.set(item.skill, list)
    }
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length)
  }, [endorsements, targetUserId])

  return (
    <section className="rounded-2xl border border-line bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-navy">Yetkinlik Onayları</h3>
          <p className="text-xs text-muted">
            {targetUserName} için mezun ve yönetici onayları
          </p>
        </div>
        <span className="rounded-full bg-[#eaf2fc] px-2.5 py-1 text-xs font-extrabold text-brand">
          {endorsements.filter((e) => e.targetUserId === targetUserId).length} onay
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {grouped.map(([skill, items]) => {
          const endorsedByMe = items.some((e) => e.endorserId === currentUserId)
          const latest = items[0]
          return (
            <div
              key={skill}
              className="flex items-start justify-between gap-2 rounded-xl border border-line bg-canvas px-3 py-2"
            >
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-navy">{skill}</p>
                <p className="text-xs text-muted">
                  {items.length > 0
                    ? items.map((i) => i.endorserName).slice(0, 2).join(', ')
                    : 'Henüz onay yok'}
                </p>
                {latest && (
                  <p className="mt-0.5 text-[11px] text-muted">
                    {latest.workContext} · {latest.createdAt}
                    {latest.note ? ` — "${latest.note}"` : ''}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-extrabold text-brand ring-1 ring-line">
                  {items.length}
                </span>
                {canEndorse && (
                  <button
                    type="button"
                    onClick={() =>
                      onToggleEndorse({
                        skill,
                        workContext,
                        note: note.trim() || undefined,
                      })
                    }
                    className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                      endorsedByMe
                        ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                        : 'bg-brand text-white hover:bg-navy'
                    }`}
                  >
                    {endorsedByMe ? 'Onaylandı' : 'Onayla'}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {canEndorse && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const payload = {
              skill: selectedSkill,
              workContext,
              note: note.trim() || undefined,
            }
            if (onUpsertEndorse) onUpsertEndorse(payload)
            else onToggleEndorse(payload)
            setNote('')
          }}
          className="mt-3 grid gap-2 border-t border-line pt-3 sm:grid-cols-[1fr_1fr_2fr_auto]"
        >
          <select
            aria-label="Onaylanacak yetkinlik"
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value as EndorsableSkill)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-bold text-navy"
          >
            {DEFAULT_SKILLS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            aria-label="Çalışma bağlamı"
            value={workContext}
            onChange={(e) => setWorkContext(e.target.value)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-bold text-navy"
          >
            <option value="Proje Ekibi">Proje Ekibi</option>
            <option value="Kahve Molası">Kahve Molası</option>
            <option value="Staj / Vaka Çalışması">Staj / Vaka Çalışması</option>
          </select>
          <input
            type="text"
            maxLength={160}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={`Kısa not (${currentUserName}${currentUserCompany ? ` · ${currentUserCompany}` : ''})`}
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs text-navy"
          />
          <button
            type="submit"
            className="rounded-xl bg-navy px-3 py-2 text-xs font-extrabold text-white hover:bg-brand"
          >
            Kaydet
          </button>
        </form>
      )}
    </section>
  )
}