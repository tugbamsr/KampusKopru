import React, { useEffect, useState } from 'react'
import type { AlumniMessage } from './AlumniProfileModal'

export const InboxPanel: React.FC<{
  senderName: string
  initialToId?: string
  onAnnounce: (msg: string) => void
}> = ({ senderName, initialToId, onAnnounce }) => {
  const [messages, setMessages] = useState<AlumniMessage[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('kk_messages') || '[]')
    } catch {
      return []
    }
  })

  const threads = Array.from(
    messages.reduce((map, m) => {
      const cur = map.get(m.toId) ?? { toId: m.toId, toName: m.toName, items: [] as AlumniMessage[] }
      cur.items.push(m)
      map.set(m.toId, cur)
      return map
    }, new Map<string, { toId: string; toName: string; items: AlumniMessage[] }>())
  ).map(([, v]) => v)

  const [selectedId, setSelectedId] = useState<string>(() => initialToId || threads[0]?.toId || '')
  const [draft, setDraft] = useState('')

  useEffect(() => {
    if (initialToId) setSelectedId(initialToId)
  }, [initialToId])

  useEffect(() => {
    try {
      localStorage.setItem('kk_messages', JSON.stringify(messages))
    } catch {}
  }, [messages])

  const activeThread = threads.find((t) => t.toId === selectedId) ?? threads[0]

  const send = () => {
    const clean = draft.trim()
    if (!clean || !activeThread) return
    const item: AlumniMessage = {
      id: 'dm-' + Date.now(),
      toId: activeThread.toId,
      toName: activeThread.toName,
      fromName: senderName || 'Tuğba Mısır',
      text: clean,
      createdAt: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    }
    setMessages((prev) => [...prev, item])
    setDraft('')
    onAnnounce(`${activeThread.toName} kişisine mesaj gönderildi.`)
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold">Mesaj Kutum</h2>
        <p className="text-sm text-muted">Mesaj attığın mezunlar ve yazışma geçmişi.</p>
      </div>

      {threads.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-6 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
          Henüz mesajlaşma yok. Mezun Ağı'ndan bir profil açıp mesaj gönderebilirsin.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-[260px_1fr]">
          <div className="space-y-2 rounded-2xl border border-line bg-white p-3 dark:bg-slate-900">
            {threads.map((t) => {
              const last = t.items[t.items.length - 1]
              const active = activeThread?.toId === t.toId
              return (
                <button
                  key={t.toId}
                  type="button"
                  onClick={() => setSelectedId(t.toId)}
                  className={`w-full rounded-xl p-3 text-left transition ${
                    active ? 'bg-[#e8f1fc] text-[#1c5796]' : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm font-extrabold">{t.toName}</strong>
                    <span className="text-xs opacity-75">{last?.createdAt}</span>
                  </div>
                  <p className="mt-1 truncate text-xs opacity-80">{last?.text}</p>
                </button>
              )
            })}
          </div>

          {activeThread && (
            <div className="flex flex-col justify-between rounded-2xl border border-line bg-white p-4 dark:bg-slate-900">
              <div className="border-b border-line pb-3">
                <h3 className="text-base font-extrabold">{activeThread.toName}</h3>
                <span className="text-xs text-muted">{activeThread.items.length} mesaj</span>
              </div>

              <div className="my-4 max-h-80 space-y-2 overflow-y-auto pr-1">
                {activeThread.items.map((m) => (
                  <div key={m.id} className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800">
                    <div className="flex justify-between text-xs text-muted">
                      <strong className="text-slate-900 dark:text-slate-100">{m.fromName}</strong>
                      <span>{m.createdAt}</span>
                    </div>
                    <p className="mt-1">{m.text}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') send() }}
                  placeholder={`${activeThread.toName} kişisine yaz...`}
                  className="min-h-11 flex-1 rounded-xl border border-line bg-white px-4 text-sm outline-none focus:border-[#1c5796] dark:bg-slate-950"
                />
                <button
                  type="button"
                  onClick={send}
                  className="min-h-11 rounded-xl bg-[#1c5796] px-5 text-sm font-extrabold text-white"
                >
                  Gönder
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
