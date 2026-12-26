import { useEffect, useState, type FormEvent } from 'react'

export type MentoringGoalTask = {
  id: string
  title: string
  done: boolean
}

export type MentoringGoal = {
  id: string
  title: string
  mentorName: string
  meetingDate?: string
  targetDate?: string
  reflection?: string
  tasks: MentoringGoalTask[]
  createdAt: string
}

export type MentoringSessionSummary = {
  key: string
  mentorName: string
  date?: string
  status: string
  note?: string
}

const STORAGE_KEY = 'kk_mentoring_progress'

function loadGoals(): MentoringGoal[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveGoals(items: MentoringGoal[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // storage unavailable
  }
}

const card = 'rounded-2xl border border-line bg-white shadow-[0_2px_8px_#142d4e06]'
const field = 'min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy placeholder:text-muted'
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition-colors disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-muted'
const solid = `${button} bg-brand text-white hover:bg-navy`
const outline = `${button} border border-line bg-white text-brand hover:bg-blue-50`

type Props = {
  sessions: MentoringSessionSummary[]
  mentorNames: string[]
  onAnnounce: (msg: string, error?: boolean) => void
}

export function MentoringProgressPanel({ sessions, mentorNames, onAnnounce }: Props) {
  const [goals, setGoals] = useState<MentoringGoal[]>(() => loadGoals())
  const [activeTab, setActiveTab] = useState<'goals' | 'history'>('goals')
  const [showForm, setShowForm] = useState(false)

  // Yeni hedef formu state'leri
  const [title, setTitle] = useState('')
  const [mentorName, setMentorName] = useState(mentorNames[0] ?? '')
  const [targetDate, setTargetDate] = useState('')
  const [reflection, setReflection] = useState('')
  const [tasksText, setTasksText] = useState('')

  // Mevcut hedefe hızlı görev ekleme
  const [newTaskInputs, setNewTaskInputs] = useState<Record<string, string>>({})

  useEffect(() => {
    saveGoals(goals)
  }, [goals])

  const allTasks = goals.flatMap((g) => g.tasks)
  const completedTasksCount = allTasks.filter((t) => t.done).length
  const totalProgress = allTasks.length
    ? Math.round((completedTasksCount / allTasks.length) * 100)
    : 0
  const completedGoalsCount = goals.filter(
    (g) => g.tasks.length > 0 && g.tasks.every((t) => t.done),
  ).length

  const handleCreateGoal = (e: FormEvent) => {
    e.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      onAnnounce('Lütfen bir hedef başlığı yaz.', true)
      return
    }
    const parsedTasks: MentoringGoalTask[] = tasksText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => ({
        id: `t-${Date.now()}-${idx}`,
        title: line,
        done: false,
      }))

    const newGoal: MentoringGoal = {
      id: `goal-${Date.now()}`,
      title: cleanTitle,
      mentorName: mentorName.trim() || 'Genel Mentorluk',
      targetDate: targetDate || undefined,
      reflection: reflection.trim() || undefined,
      tasks: parsedTasks,
      createdAt: new Date().toLocaleDateString('tr-TR'),
    }

    setGoals((prev) => [newGoal, ...prev])
    setTitle('')
    setTargetDate('')
    setReflection('')
    setTasksText('')
    setShowForm(false)
    setActiveTab('goals')
    onAnnounce('Yeni mentorluk hedefi eklendi.')
  }

  const toggleTask = (goalId: string, taskId: string) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? {
              ...g,
              tasks: g.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
            }
          : g,
      ),
    )
  }

  const addTaskToGoal = (goalId: string) => {
    const text = (newTaskInputs[goalId] ?? '').trim()
    if (!text) return
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? {
              ...g,
              tasks: [...g.tasks, { id: `t-${Date.now()}`, title: text, done: false }],
            }
          : g,
      ),
    )
    setNewTaskInputs((prev) => ({ ...prev, [goalId]: '' }))
    onAnnounce('Görev hedefe eklendi.')
  }

  const deleteGoal = (goalId: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId))
    onAnnounce('Hedef silindi.')
  }

  const prefillFromSession = (session: MentoringSessionSummary) => {
    setMentorName(session.mentorName)
    setTitle(`${session.mentorName} görüşmesi sonrası aksiyon planı`)
    setReflection(session.note ?? '')
    setShowForm(true)
    setActiveTab('goals')
  }

  return (
    <section className={`${card} p-5`}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold tracking-[-.035em]">Mentorluk Gelişim Takibi</h2>
          <p className="mt-1 text-sm font-medium text-muted">
            Kahve Molası görüşmelerinden sonra hedefler belirle, görevlerini tamamla ve ilerlemeni izle.
          </p>
        </div>
        <button type="button" className={solid} onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Formu Kapat' : '+ Yeni Hedef Ekle'}
        </button>
      </div>

      {/* Özet Metrikler */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-canvas p-3">
          <p className="text-xs font-extrabold text-muted">Görüşme Sayısı</p>
          <strong className="mt-1 block text-2xl font-extrabold text-navy">{sessions.length}</strong>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-3">
          <p className="text-xs font-extrabold text-muted">Aktif Hedef</p>
          <strong className="mt-1 block text-2xl font-extrabold text-brand">{goals.length}</strong>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-3">
          <p className="text-xs font-extrabold text-muted">Biten Görev</p>
          <strong className="mt-1 block text-2xl font-extrabold text-emerald-700">
            {completedTasksCount}/{allTasks.length}
          </strong>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-3">
          <p className="text-xs font-extrabold text-muted">Genel İlerleme</p>
          <strong className="mt-1 block text-2xl font-extrabold text-navy">%{totalProgress}</strong>
        </div>
      </div>

      {/* Genel İlerleme Çubuğu */}
      <div className="mb-5">
        <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-muted">
          <span>Tamamlanan Hedef: {completedGoalsCount}/{goals.length}</span>
          <span>%{totalProgress}</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-brand transition-all duration-300"
            style={{ width: `${totalProgress}%` }}
          />
        </div>
      </div>

      {/* Yeni Hedef Formu */}
      {showForm && (
        <form onSubmit={handleCreateGoal} className="mb-5 grid gap-3 rounded-2xl border border-[#dce9f8] bg-[#eef5fe] p-4">
          <h3 className="text-sm font-extrabold text-navy">Yeni Gelişim Hedefi</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Hedef Başlığı
              <input
                className={field}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn. LinkedIn profilimi güncelle ve 2 proje ekle"
                required
              />
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              İlgili Mentor
              <input
                className={field}
                list="kk-mentor-list"
                value={mentorName}
                onChange={(e) => setMentorName(e.target.value)}
                placeholder="Mentor adı seç veya yaz"
              />
              <datalist id="kk-mentor-list">
                {mentorNames.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Hedef Tarih (İsteğe bağlı)
              <input
                className={field}
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Görüşme Notu / Öğrendiklerim
              <input
                className={field}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="Kısa özet veya mentor tavsiyesi"
              />
            </label>
          </div>
          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Alt Görevler (Her satıra bir görev yaz)
            <textarea
              className={field}
              rows={3}
              value={tasksText}
              onChange={(e) => setTasksText(e.target.value)}
              placeholder={'Özgeçmişteki proje açıklamalarını güncelle\nGitHub README dosyasını düzenle\nHaftaya tekrar geri bildirim iste'}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className={solid}>Hedefi Kaydet</button>
            <button type="button" className={outline} onClick={() => setShowForm(false)}>Vazgeç</button>
          </div>
        </form>
      )}

      {/* Sekmeler */}
      <div className="mb-4 flex gap-2 border-b border-line pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('goals')}
          className={`${button} min-h-9 px-3 py-1.5 text-xs ${activeTab === 'goals' ? 'bg-[#e8f1fc] text-brand' : 'text-muted hover:bg-canvas'}`}
        >
          Hedefler & Görevler ({goals.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`${button} min-h-9 px-3 py-1.5 text-xs ${activeTab === 'history' ? 'bg-[#e8f1fc] text-brand' : 'text-muted hover:bg-canvas'}`}
        >
          Görüşme Geçmişi ({sessions.length})
        </button>
      </div>

      {/* Sekme 1: Hedefler & Görevler */}
      {activeTab === 'goals' && (
        <div className="grid gap-3">
          {!goals.length ? (
            <p className="rounded-xl border border-line bg-canvas p-4 text-sm font-semibold text-muted">
              Henüz eklenmiş bir mentorluk hedefin yok. Yukarıdan <strong>+ Yeni Hedef Ekle</strong> butonuna tıklayarak veya <strong>Görüşme Geçmişi</strong> sekmesinden bir görüşmeye hedef bağlayarak başlayabilirsin.
            </p>
          ) : (
            goals.map((g) => {
              const done = g.tasks.filter((t) => t.done).length
              const pct = g.tasks.length ? Math.round((done / g.tasks.length) * 100) : 0
              return (
                <article key={g.id} className="rounded-xl border border-line bg-canvas p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-extrabold text-navy">{g.title}</h3>
                      <p className="mt-0.5 text-xs font-semibold text-muted">
                        Mentor: {g.mentorName} · Oluşturuldu: {g.createdAt}
                        {g.targetDate ? ` · Hedef: ${g.targetDate}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${pct === 100 && g.tasks.length > 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-[#eaf2fc] text-brand'}`}>
                        %{pct}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteGoal(g.id)}
                        className="rounded-lg px-2 py-1 text-xs font-bold text-muted hover:bg-white hover:text-red-700"
                      >
                        Sil
                      </button>
                    </div>
                  </div>

                  {g.reflection && (
                    <p className="mt-2 rounded-lg bg-white px-3 py-2 text-xs text-muted">
                      <strong>Not:</strong> {g.reflection}
                    </p>
                  )}

                  <div className="mt-3 grid gap-1.5">
                    {g.tasks.map((t) => (
                      <label
                        key={t.id}
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-white px-3 py-2 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={t.done}
                          onChange={() => toggleTask(g.id, t.id)}
                          className="size-4 accent-brand"
                        />
                        <span className={t.done ? 'text-muted line-through' : 'font-semibold text-navy'}>
                          {t.title}
                        </span>
                      </label>
                    ))}
                  </div>

                  <div className="mt-3 flex gap-2">
                    <input
                      className={`${field} min-h-9 py-1 text-xs`}
                      placeholder="Bu hedefe yeni görev ekle..."
                      value={newTaskInputs[g.id] ?? ''}
                      onChange={(e) => setNewTaskInputs((prev) => ({ ...prev, [g.id]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addTaskToGoal(g.id)
                        }
                      }}
                    />
                    <button
                      type="button"
                      className={`${outline} min-h-9 px-3 py-1 text-xs`}
                      onClick={() => addTaskToGoal(g.id)}
                    >
                      Ekle
                    </button>
                  </div>
                </article>
              )
            })
          )}
        </div>
      )}

      {/* Sekme 2: Görüşme Geçmişi */}
      {activeTab === 'history' && (
        <div className="grid gap-3">
          {!sessions.length ? (
            <p className="rounded-xl border border-line bg-canvas p-4 text-sm font-semibold text-muted">
              Henüz kayıtlı bir Kahve Molası görüşmen bulunmuyor.
            </p>
          ) : (
            sessions.map((s) => (
              <div
                key={s.key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-canvas p-4"
              >
                <div className="min-w-0">
                  <p className="font-extrabold text-navy">{s.mentorName}</p>
                  <p className="mt-0.5 text-xs font-semibold text-muted">
                    {s.date ?? 'Tarih belirtilmedi'} · Durum: {s.status}
                  </p>
                  {s.note && <p className="mt-1 text-xs text-muted">{s.note}</p>}
                </div>
                <button
                  type="button"
                  className={`${outline} min-h-9 px-3 py-1 text-xs`}
                  onClick={() => prefillFromSession(s)}
                >
                  Bu Görüşmeden Hedef Oluştur
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  )
}