import React, { useMemo, useState } from 'react'
import type { AuditCategory, AuditLogEntry, AuditSeverity } from '../lib/auditLog'
import { exportAuditLogsCsv } from '../lib/auditLog'

interface Props {
  logs: AuditLogEntry[]
  onClearLogs: () => void
  onAnnounce?: (msg: string, error?: boolean) => void
}

const categoryLabels: Record<AuditCategory, string> = {
  auth: 'Oturum',
  mentoring: 'Mentorluk',
  application: 'Başvuru',
  event: 'Etkinlik',
  verification: 'Doğrulama',
  moderation: 'Moderasyon',
  privacy: 'Gizlilik',
  fair: 'Kariyer Fuarı',
  project: 'Projeler',
  system: 'Sistem',
}

const severityBadge: Record<AuditSeverity, string> = {
  info: 'bg-[#eaf2fc] text-[#204f83]',
  warning: 'bg-amber-50 text-amber-900',
  critical: 'bg-red-50 text-red-800',
}

export function AuditLogPanel({ logs, onClearLogs, onAnnounce }: Props) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'' | AuditCategory>('')
  const [severity, setSeverity] = useState<'' | AuditSeverity>('')
  const [actorRole, setActorRole] = useState('')

  const roles = useMemo(
    () => Array.from(new Set(logs.map((l) => l.actorRole).filter(Boolean))),
    [logs],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR')
    return logs.filter((l) => {
      if (category && l.category !== category) return false
      if (severity && l.severity !== severity) return false
      if (actorRole && l.actorRole !== actorRole) return false
      if (!q) return true
      const hay = `${l.actorName} ${l.actorId} ${l.action} ${l.targetLabel ?? ''} ${l.details ?? ''}`.toLocaleLowerCase('tr-TR')
      return hay.includes(q)
    })
  }, [logs, query, category, severity, actorRole])

  const handleDownloadCsv = () => {
    const csv = exportAuditLogsCsv(filtered)
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kampuskopru-denetim-kayitlari-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    onAnnounce?.(`${filtered.length} denetim kaydı CSV olarak indirildi.`)
  }

  const formatTime = (iso: string) => {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return iso
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(d)
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold tracking-[-.035em]">Sistem Denetim ve İşlem Kayıtları</h2>
          <p className="mt-1 text-sm text-muted">
            Kim, hangi işlemi, hangi hedef üzerinde ve ne zaman gerçekleştirdiğini izle; CSV olarak dışa aktar.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={!filtered.length}
            className="inline-flex min-h-11 items-center rounded-xl border border-line bg-white px-4 text-sm font-extrabold text-brand hover:bg-blue-50 disabled:opacity-50"
          >
            CSV İndir ({filtered.length})
          </button>
          <button
            type="button"
            onClick={onClearLogs}
            disabled={!logs.length}
            className="inline-flex min-h-11 items-center rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-extrabold text-red-800 hover:bg-red-100 disabled:opacity-50"
          >
            Kayıtları Temizle
          </button>
        </div>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Kullanıcı, işlem veya detay ara..."
          className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm text-navy"
        />
        <select
          aria-label="Kategori filtresi"
          value={category}
          onChange={(e) => setCategory(e.target.value as '' | AuditCategory)}
          className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm text-navy"
        >
          <option value="">Tüm kategoriler</option>
          {(Object.keys(categoryLabels) as AuditCategory[]).map((k) => (
            <option key={k} value={k}>{categoryLabels[k]}</option>
          ))}
        </select>
        <select
          aria-label="Önem derecesi filtresi"
          value={severity}
          onChange={(e) => setSeverity(e.target.value as '' | AuditSeverity)}
          className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm text-navy"
        >
          <option value="">Tüm önem seviyeleri</option>
          <option value="info">Bilgi</option>
          <option value="warning">Uyarı</option>
          <option value="critical">Kritik</option>
        </select>
        <select
          aria-label="Rol filtresi"
          value={actorRole}
          onChange={(e) => setActorRole(e.target.value)}
          className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm text-navy"
        >
          <option value="">Tüm roller</option>
          {roles.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      {!filtered.length ? (
        <p className="rounded-xl border border-line bg-canvas p-4 text-sm font-semibold text-muted">
          Filtreye uygun denetim kaydı bulunamadı.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="border-b border-line bg-canvas text-xs font-extrabold uppercase text-muted">
              <tr>
                <th className="px-3 py-2.5">Zaman</th>
                <th className="px-3 py-2.5">Kullanıcı</th>
                <th className="px-3 py-2.5">Kategori</th>
                <th className="px-3 py-2.5">İşlem</th>
                <th className="px-3 py-2.5">Hedef</th>
                <th className="px-3 py-2.5">Detay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((item) => (
                <tr key={item.id} className="align-top hover:bg-canvas/60">
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs text-muted">
                    {formatTime(item.timestamp)}
                  </td>
                  <td className="px-3 py-2.5">
                    <strong className="block font-extrabold text-navy">{item.actorName}</strong>
                    <span className="text-xs text-muted">{item.actorRole}</span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-extrabold ${severityBadge[item.severity]}`}>
                      {categoryLabels[item.category]}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-navy">{item.action}</td>
                  <td className="px-3 py-2.5 text-muted">
                    {item.targetLabel ?? item.targetId ?? item.targetType}
                  </td>
                  <td className="px-3 py-2.5 text-muted">{item.details ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}