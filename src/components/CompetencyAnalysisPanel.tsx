import React, { useMemo, useState } from 'react'
import {
  analyzeCompetencies,
  ROLE_COMPETENCY_PROFILES,
} from '../lib/competencyAnalysis'

type Props = {
  skills?: string
  interests?: string
  bio?: string
  cv?: string
  department?: string
  onAddSkill: (skill: string) => void
  onGoCoffee: () => void
  onGoJobs: () => void
}

export function CompetencyAnalysisPanel({
  skills,
  interests,
  bio,
  cv,
  department,
  onAddSkill,
  onGoCoffee,
  onGoJobs,
}: Props) {
  const [targetRoleId, setTargetRoleId] = useState(ROLE_COMPETENCY_PROFILES[0].id)

  const analysis = useMemo(
    () =>
      analyzeCompetencies({
        targetRoleId,
        skills,
        interests,
        bio,
        cv,
        department,
      }),
    [targetRoleId, skills, interests, bio, cv, department],
  )

  return (
    <section className="grid gap-5 rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex rounded-full bg-[#e8f1fc] px-2.5 py-1 text-xs font-extrabold text-brand">
            YZ Yetkinlik Analizi
          </span>
          <h2 className="mt-2 text-xl font-extrabold tracking-tight text-navy">
            Hedef Meslek Yetkinlik Karşılaştırması
          </h2>
          <p className="mt-1 text-sm text-muted">
            Profilindeki beceri, CV ve ilgi alanlarını seçtiğin rolün gereksinimleriyle kıyaslar.
          </p>
        </div>

        <label className="grid min-w-[240px] gap-1.5 text-sm font-extrabold text-navy">
          Hedef Rol
          <select
            className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-navy"
            value={targetRoleId}
            onChange={(e) => setTargetRoleId(e.target.value)}
          >
            {ROLE_COMPETENCY_PROFILES.map((role) => (
              <option key={role.id} value={role.id}>
                {role.roleTitle} ({role.sector})
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Skor Özeti */}
      <div className="grid gap-4 rounded-xl border border-line bg-canvas p-4 sm:grid-cols-[180px_1fr] sm:items-center">
        <div className="text-center sm:border-r sm:border-line sm:pr-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-muted">
            Uyum Skoru
          </p>
          <p className="mt-1 text-4xl font-extrabold text-brand">%{analysis.matchScore}</p>
          <p className="mt-1 text-xs font-semibold text-muted">
            {analysis.matchedSkills.length}/{analysis.profile.coreSkills.length} temel yetkinlik
          </p>
        </div>

        <div className="grid gap-3">
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-brand transition-all duration-300"
              style={{ width: `${analysis.matchScore}%` }}
            />
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold text-muted">
            <span>Önerilen araçlar: {analysis.profile.recommendedTools.join(' · ')}</span>
            <span>·</span>
            <span>Mentor odağı: {analysis.profile.mentorTopicHint}</span>
          </div>
        </div>
      </div>

      {/* Mevcut vs Eksik Yetkinlikler */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4">
          <h3 className="text-sm font-extrabold text-emerald-900">
            Eşleşen Yetkinlikler ({analysis.matchedSkills.length})
          </h3>
          {analysis.matchedSkills.length ? (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {analysis.matchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900"
                >
                  ✓ {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-emerald-900/80">
              Henüz doğrudan eşleşen temel yetkinlik bulunamadı.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-amber-200/90 bg-amber-50/60 p-4">
          <h3 className="text-sm font-extrabold text-amber-950">
            Eksik Yetkinlikler ({analysis.missingSkills.length})
          </h3>
          {analysis.missingSkills.length ? (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {analysis.missingSkills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => onAddSkill(skill)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-amber-300 bg-white px-3 py-1 text-xs font-extrabold text-amber-950 hover:bg-amber-100"
                  title="Profilindeki becerilere ekle"
                >
                  + {skill}
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm font-semibold text-emerald-900">
              Bu rol için tüm temel yetkinlikler profilinde mevcut.
            </p>
          )}
        </div>
      </div>

      {/* Geliştirme Önerileri */}
      <div className="grid gap-2.5">
        <h3 className="text-sm font-extrabold text-navy">Geliştirme Önerileri</h3>
        {analysis.recommendations.length ? (
          <div className="divide-y divide-line rounded-xl border border-line">
            {analysis.recommendations.map((rec) => (
              <div
                key={rec.skill}
                className="flex flex-wrap items-center justify-between gap-3 p-3.5 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="font-extrabold text-navy">{rec.skill}</strong>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                        rec.priority === 'Yüksek'
                          ? 'bg-rose-50 text-rose-800'
                          : 'bg-sky-50 text-sky-800'
                      }`}
                    >
                      {rec.priority} Öncelik
                    </span>
                    <span className="text-xs font-semibold text-muted">
                      ~{rec.estimatedWeeks} hafta
                    </span>
                  </div>
                  <p className="mt-1 text-muted">{rec.action}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onAddSkill(rec.skill)}
                  className="min-h-10 rounded-xl border border-line px-3 text-xs font-extrabold text-brand hover:bg-blue-50"
                >
                  Becerilere Ekle
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">
            Ek bir beceri açığı görünmüyor; doğrudan ilanlara ve mentor görüşmelerine odaklanabilirsin.
          </p>
        )}
      </div>

      {/* Hızlı Aksiyonlar */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={onGoCoffee}
          className="inline-flex min-h-11 items-center rounded-xl bg-brand px-4 text-sm font-extrabold text-white hover:bg-navy"
        >
          Uygun Mentor Bul
        </button>
        <button
          type="button"
          onClick={onGoJobs}
          className="inline-flex min-h-11 items-center rounded-xl border border-line bg-white px-4 text-sm font-extrabold text-brand hover:bg-blue-50"
        >
          İlgili İlanları Gör
        </button>
      </div>
    </section>
  )
}