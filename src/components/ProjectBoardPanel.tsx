import React, { useMemo, useState } from 'react'
import {
  PROJECT_CATEGORIES,
  PROJECT_ROLES,
  type ProjectCategory,
  type ProjectPosting,
  type ProjectRoleType,
} from '../lib/projects'

interface ProjectBoardPanelProps {
  projects: ProjectPosting[]
  currentUserId: string
  currentUserName: string
  currentUserDepartment: string
  canCreate: boolean
  onCreateProject: (input: {
    title: string
    category: ProjectCategory
    summary: string
    techStack: string[]
    duration: string
    roles: { role: ProjectRoleType; needed: number }[]
  }) => void
  onApplyRole: (projectId: string, roleSlotId: string, note: string) => void
  onReviewApplication: (
    projectId: string,
    applicationId: string,
    decision: 'Kabul Edildi' | 'Reddedildi',
  ) => void
}

const card = 'rounded-2xl border border-line bg-white shadow-[0_2px_8px_#142d4e06]'
const field =
  'min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy placeholder:text-muted'
const solid =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-navy disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-muted'
const outline =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-extrabold text-brand transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60'

export const ProjectBoardPanel: React.FC<ProjectBoardPanelProps> = ({
  projects,
  currentUserId,
  currentUserName,
  currentUserDepartment,
  canCreate,
  onCreateProject,
  onApplyRole,
  onReviewApplication,
}) => {
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<'' | ProjectRoleType>('')
  const [categoryFilter, setCategoryFilter] = useState<'' | ProjectCategory>('')
  const [onlyMine, setOnlyMine] = useState(false)
  const [showCreate, setShowCreate] = useState(false)

  // Yeni proje formu
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<ProjectCategory>('Yazılım')
  const [duration, setDuration] = useState('8 Hafta')
  const [techInput, setTechInput] = useState('React, TypeScript, Figma')
  const [summary, setSummary] = useState('')
  const [selectedRoles, setSelectedRoles] = useState<Record<ProjectRoleType, number>>({
    Yazılımcı: 1,
    Tasarımcı: 1,
    'İş Analisti': 1,
    'Veri / Yapay Zeka': 0,
    'Ürün Yöneticisi': 0,
  })

  // Başvuru notları (projectId:roleSlotId -> note)
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [activeSlot, setActiveSlot] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR')
    return projects.filter((p) => {
      if (onlyMine && p.ownerId !== currentUserId) return false
      if (categoryFilter && p.category !== categoryFilter) return false
      if (roleFilter && !p.roles.some((r) => r.role === roleFilter && r.filled < r.needed)) {
        return false
      }
      if (!q) return true
      const hay = `${p.title} ${p.summary} ${p.ownerName} ${p.ownerDepartment} ${p.techStack.join(' ')} ${p.roles.map((r) => r.role).join(' ')}`.toLocaleLowerCase(
        'tr-TR',
      )
      return hay.includes(q)
    })
  }, [projects, query, roleFilter, categoryFilter, onlyMine, currentUserId])

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const slots = PROJECT_ROLES.map((role) => ({
      role,
      needed: Math.max(0, Math.min(5, selectedRoles[role] ?? 0)),
    })).filter((s) => s.needed > 0)

    if (title.trim().length < 4 || summary.trim().length < 12 || slots.length === 0) return

    onCreateProject({
      title: title.trim(),
      category,
      summary: summary.trim(),
      duration: duration.trim() || '6 Hafta',
      techStack: techInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      roles: slots,
    })

    setTitle('')
    setSummary('')
    setShowCreate(false)
  }

  return (
    <section aria-labelledby="projects-heading" className="grid gap-5">
      <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-5`}>
        <div>
          <h2 id="projects-heading" className="text-xl font-extrabold tracking-tight">
            Proje İlanları ve Ekip Arkadaşı Bulma
          </h2>
          <p className="mt-1 text-sm text-muted">
            Yazılım, tasarım veya iş analizi projeleri aç; eksik roller için ekip arkadaşlarıyla eşleş.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            aria-expanded={showCreate}
            onClick={() => setShowCreate((v) => !v)}
            className={solid}
          >
            {showCreate ? 'Formu Kapat' : '+ Yeni Proje İlanı Aç'}
          </button>
        )}
      </div>

      {showCreate && canCreate && (
        <form onSubmit={handleCreate} className={`${card} grid gap-4 p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <h3 className="text-base font-extrabold">Yeni Proje İlanı</h3>
            <span className="text-xs font-bold text-muted">
              İlan Sahibi: {currentUserName} · {currentUserDepartment}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-sm font-extrabold sm:col-span-2">
              Proje Başlığı
              <input
                className={field}
                required
                minLength={4}
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn. Kampüs Ulaşım Raporlama Platformu"
              />
            </label>
            <label className="grid gap-1 text-sm font-extrabold">
              Kategori
              <select
                className={field}
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
              >
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="grid gap-1 text-sm font-extrabold">
            Proje Özeti ve Hedef
            <textarea
              className={field}
              required
              minLength={12}
              maxLength={600}
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Ne geliştiriyorsunuz, teslim çıktısı nedir ve kimlere ihtiyaç var?"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-extrabold">
              Araçlar / Teknolojiler (virgülle ayır)
              <input
                className={field}
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder="React, Node.js, Figma, BPMN"
              />
            </label>
            <label className="grid gap-1 text-sm font-extrabold">
              Tahmini Süre
              <input
                className={field}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="Örn. 8 Hafta"
              />
            </label>
          </div>

          <fieldset className="grid gap-2">
            <legend className="text-sm font-extrabold">Aranan Roller ve Kontenjan</legend>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {PROJECT_ROLES.map((r) => (
                <label
                  key={r}
                  className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-extrabold"
                >
                  <span>{r}</span>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={selectedRoles[r]}
                    onChange={(e) =>
                      setSelectedRoles((prev) => ({
                        ...prev,
                        [r]: Math.max(0, Math.min(5, Number(e.target.value) || 0)),
                      }))
                    }
                    className="w-14 rounded-lg border border-line bg-white px-2 py-1 text-center text-sm"
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap gap-2">
            <button type="submit" className={solid}>
              İlanı Yayınla
            </button>
            <button type="button" className={outline} onClick={() => setShowCreate(false)}>
              İptal
            </button>
          </div>
        </form>
      )}

      <div className={`${card} grid gap-3 p-4 sm:grid-cols-[2fr_1fr_1fr_auto]`}>
        <input
          type="search"
          className={field}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Proje, beceri veya bölüm ara..."
          aria-label="Proje ara"
        />
        <select
          className={field}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as '' | ProjectRoleType)}
          aria-label="Aranan role göre filtrele"
        >
          <option value="">Tüm Roller</option>
          {PROJECT_ROLES.map((r) => (
            <option key={r} value={r}>
              {r} arayanlar
            </option>
          ))}
        </select>
        <select
          className={field}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as '' | ProjectCategory)}
          aria-label="Kategoriye göre filtrele"
        >
          <option value="">Tüm Kategoriler</option>
          {PROJECT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          type="button"
          aria-pressed={onlyMine}
          onClick={() => setOnlyMine((v) => !v)}
          className={onlyMine ? solid : outline}
        >
          Projelerim
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className={`${card} p-5 text-sm font-semibold text-muted`}>
          Filtrelere uygun proje ilanı bulunamadı.
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((project) => {
            const isOwner = project.ownerId === currentUserId
            const totalNeeded = project.roles.reduce((a, b) => a + b.needed, 0)
            const totalFilled = project.roles.reduce((a, b) => a + b.filled, 0)

            return (
              <article key={project.id} className={`${card} flex flex-col gap-4 p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[#eaf2fc] px-2.5 py-0.5 text-xs font-extrabold text-brand">
                        {project.category}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          project.status === 'Açık'
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {project.status}
                      </span>
                      <span className="text-xs font-semibold text-muted">
                        · {project.duration}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-extrabold tracking-tight">{project.title}</h3>
                    <p className="text-xs font-semibold text-muted">
                      {project.ownerName} · {project.ownerDepartment}
                    </p>
                  </div>
                  <span className="rounded-xl bg-canvas px-3 py-1.5 text-xs font-extrabold text-navy">
                    Ekip: {totalFilled}/{totalNeeded}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-muted">{project.summary}</p>

                {project.techStack.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-line bg-canvas px-2 py-0.5 text-xs font-bold text-navy"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="grid gap-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-muted">
                    Roller
                  </p>
                  {project.roles.map((slot) => {
                    const slotKey = `${project.id}:${slot.id}`
                    const openCount = Math.max(0, slot.needed - slot.filled)
                    const myApp = project.applications.find(
                      (a) => a.applicantId === currentUserId && a.roleSlotId === slot.id,
                    )
                    const isFormOpen = activeSlot === slotKey

                    return (
                      <div
                        key={slot.id}
                        className="rounded-xl border border-line bg-canvas/70 p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-extrabold">
                            {slot.role}{' '}
                            <span className="text-xs font-semibold text-muted">
                              ({slot.filled}/{slot.needed} dolu)
                            </span>
                          </span>

                          {isOwner ? (
                            <span className="text-xs font-bold text-brand">Kendi Projen</span>
                          ) : myApp ? (
                            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-extrabold text-amber-900">
                              Başvuru: {myApp.status}
                            </span>
                          ) : openCount > 0 && project.status === 'Açık' ? (
                            <button
                              type="button"
                              onClick={() => setActiveSlot(isFormOpen ? null : slotKey)}
                              className="min-h-9 rounded-lg border border-line bg-white px-3 text-xs font-extrabold text-brand hover:bg-blue-50"
                            >
                              {isFormOpen ? 'Vazgeç' : 'Başvur'}
                            </button>
                          ) : (
                            <span className="text-xs font-semibold text-muted">Kontenjan dolu</span>
                          )}
                        </div>

                        {isFormOpen && !isOwner && (
                          <form
                            className="mt-2.5 grid gap-2"
                            onSubmit={(e) => {
                              e.preventDefault()
                              const msg = (notes[slotKey] ?? '').trim()
                              if (msg.length < 5) return
                              onApplyRole(project.id, slot.id, msg)
                              setActiveSlot(null)
                            }}
                          >
                            <textarea
                              rows={2}
                              required
                              minLength={5}
                              maxLength={300}
                              value={notes[slotKey] ?? ''}
                              onChange={(e) =>
                                setNotes((prev) => ({ ...prev, [slotKey]: e.target.value }))
                              }
                              placeholder={`${slot.role} rolü için kısa deneyim/portföy notu yaz...`}
                              className={field}
                            />
                            <button type="submit" className={solid}>
                              Katılım İsteği Gönder
                            </button>
                          </form>
                        )}
                      </div>
                    )
                  })}
                </div>

                {isOwner && project.applications.length > 0 && (
                  <div className="border-t border-line pt-3">
                    <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-muted">
                      Gelen Ekip Başvuruları ({project.applications.length})
                    </p>
                    <div className="grid gap-2">
                      {project.applications.map((app) => (
                        <div
                          key={app.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3 text-sm"
                        >
                          <div>
                            <strong className="font-extrabold">{app.applicantName}</strong>{' '}
                            <span className="text-xs text-muted">
                              · {app.applicantDepartment} · <strong>{app.role}</strong>
                            </span>
                            <p className="mt-0.5 text-xs text-muted">{app.note}</p>
                          </div>
                          {app.status === 'Beklemede' ? (
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  onReviewApplication(project.id, app.id, 'Kabul Edildi')
                                }
                                className="min-h-9 rounded-lg bg-brand px-3 text-xs font-extrabold text-white hover:bg-navy"
                              >
                                Kabul Et
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onReviewApplication(project.id, app.id, 'Reddedildi')
                                }
                                className="min-h-9 rounded-lg border border-line px-3 text-xs font-extrabold text-muted hover:bg-canvas"
                              >
                                Reddet
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs font-extrabold text-brand">{app.status}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}