import { useEffect, useMemo, useState } from 'react'
import { careerRoadmaps, type CareerRoadmap } from '../data/careerRoadmaps'

interface Props {
  studentSkills?: string
  studentCv?: string
  studentBio?: string
  onAddSkillToProfile: (skill: string) => void
  onGoCoffee: () => void
  onGoJobs: () => void
  onAnnounce: (msg: string) => void
}

const STORAGE_ROLE_KEY = 'kk_roadmap_role'
const STORAGE_CHECKS_KEY = 'kk_roadmap_checks'
const card = 'rounded-2xl border border-line bg-white shadow-[0_2px_8px_#142d4e06]'

const normTr = (s: string) => s.toLocaleLowerCase('tr-TR').trim()

export function CareerRoadmapPanel({
  studentSkills = '',
  studentCv = '',
  studentBio = '',
  onAddSkillToProfile,
  onGoCoffee,
  onGoJobs,
  onAnnounce,
}: Props) {
  const [selectedId, setSelectedId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ROLE_KEY)
      return careerRoadmaps.some((r) => r.id === saved) ? (saved as string) : careerRoadmaps[0].id
    } catch {
      return careerRoadmaps[0].id
    }
  })

  const [checks, setChecks] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_CHECKS_KEY) || '{}')
    } catch {
      return {}
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ROLE_KEY, selectedId)
    } catch { /* ignore */ }
  }, [selectedId])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CHECKS_KEY, JSON.stringify(checks))
    } catch { /* ignore */ }
  }, [checks])

  const roadmap: CareerRoadmap = useMemo(
    () => careerRoadmaps.find((r) => r.id === selectedId) ?? careerRoadmaps[0],
    [selectedId],
  )

  const profileTokens = useMemo(
    () => normTr(`${studentSkills} ${studentCv} ${studentBio}`),
    [studentSkills, studentCv, studentBio],
  )

  const skillStatus = roadmap.skills.map((skill) => ({
    skill,
    has: profileTokens.includes(normTr(skill)),
  }))

  const totalSteps = roadmap.skills.length + roadmap.trainings.length + roadmap.experiences.length
  const completedSteps =
    skillStatus.filter((s) => s.has).length +
    roadmap.trainings.filter((t) => Boolean(checks[t.id])).length +
    roadmap.experiences.filter((e) => Boolean(checks[e.id])).length
  const progressPercent = totalSteps ? Math.round((completedSteps / totalSteps) * 100) : 0

  const toggleCheck = (id: string, label: string) => {
    setChecks((prev) => {
      const next = !prev[id]
      onAnnounce(next ? `"${label}" tamamlandı olarak işaretlendi.` : `"${label}" işareti kaldırıldı.`)
      return { ...prev, [id]: next }
    })
  }

  return (
    <section aria-labelledby="roadmap-heading" className={`${card} mt-6 p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex rounded-full bg-[#eaf2fc] px-2.5 py-1 text-xs font-extrabold text-[#204f83]">
            Kariyer Yol Haritası
          </span>
          <h2 id="roadmap-heading" className="mt-2 text-xl font-extrabold tracking-[-.035em]">
            {roadmap.roleTitle}
          </h2>
          <p className="mt-1 text-sm font-medium text-muted">{roadmap.summary}</p>
        </div>

        <label className="grid gap-1 text-xs font-extrabold text-muted">
          Hedef Meslek
          <select
            value={roadmap.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="min-h-11 rounded-xl border border-line bg-white px-3 py-2 text-sm font-bold text-navy"
          >
            {careerRoadmaps.map((r) => (
              <option key={r.id} value={r.id}>
                {r.roleTitle} ({r.category})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold">
          <span className="text-muted">Hazırlık Durumu</span>
          <span className="text-brand">
            %{progressPercent} ({completedSteps}/{totalSteps} adım)
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-canvas">
          <div
            className="h-full rounded-full bg-brand transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-line bg-canvas/60 p-4">
          <h3 className="text-sm font-extrabold text-navy">1. Geliştirilecek Yetenekler</h3>
          <ul className="mt-3 grid gap-2">
            {skillStatus.map(({ skill, has }) => (
              <li key={skill} className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-sm">
                <span className="font-bold text-navy">{skill}</span>
                {has ? (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-extrabold text-emerald-800">
                    Profilde var
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAddSkillToProfile(skill)}
                    className="rounded-lg border border-line px-2.5 py-1 text-xs font-extrabold text-brand hover:bg-blue-50"
                  >
                    + Ekle
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-line bg-canvas/60 p-4">
          <h3 className="text-sm font-extrabold text-navy">2. Önerilen Eğitimler</h3>
          <ul className="mt-3 grid gap-2">
            {roadmap.trainings.map((t) => {
              const done = Boolean(checks[t.id])
              return (
                <li key={t.id}>
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-lg bg-white p-3 text-sm">
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => toggleCheck(t.id, t.title)}
                      className="mt-0.5 size-4 accent-brand"
                    />
                    <span className="min-w-0 flex-1">
                      <strong className={`block font-extrabold ${done ? 'text-muted line-through' : 'text-navy'}`}>
                        {t.title}
                      </strong>
                      <span className="text-xs font-semibold text-muted">
                        {t.provider} · {t.duration}
                      </span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="rounded-xl border border-line bg-canvas/60 p-4">
          <h3 className="text-sm font-extrabold text-navy">3. Hedef Deneyimler</h3>
          <ul className="mt-3 grid gap-2">
            {roadmap.experiences.map((exp) => {
              const done = Boolean(checks[exp.id])
              return (
                <li key={exp.id}>
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-lg bg-white p-3 text-sm">
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => toggleCheck(exp.id, exp.title)}
                      className="mt-0.5 size-4 accent-brand"
                    />
                    <span className="min-w-0 flex-1">
                      <strong className={`block font-extrabold ${done ? 'text-muted line-through' : 'text-navy'}`}>
                        {exp.title}
                      </strong>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted">{exp.detail}</span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onGoCoffee}
          className="inline-flex min-h-10 items-center justify-center rounded-xl bg-brand px-4 py-2 text-xs font-extrabold text-white hover:bg-navy"
        >
          Bu Alanda Mentor Bul
        </button>
        <button
          type="button"
          onClick={onGoJobs}
          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-line bg-white px-4 py-2 text-xs font-extrabold text-brand hover:bg-blue-50"
        >
          İlgili İlanları Gör
        </button>
      </div>
    </section>
  )
}