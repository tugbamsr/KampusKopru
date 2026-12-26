export type AuditCategory =
  | 'auth'
  | 'mentoring'
  | 'application'
  | 'event'
  | 'verification'
  | 'moderation'
  | 'privacy'
  | 'fair'
  | 'project'
  | 'system'

export type AuditSeverity = 'info' | 'warning' | 'critical'

export interface AuditLogEntry {
  id: string
  timestamp: string // ISO 8601
  actorId: string
  actorName: string
  actorRole: string
  category: AuditCategory
  action: string
  targetType: string
  targetId?: string
  targetLabel?: string
  severity: AuditSeverity
  details?: string
}

const STORAGE_KEY = 'kampuskopru-audit-logs-v1'
const MAX_LOGS = 500

export function loadAuditLogs(): AuditLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveAuditLogs(logs: AuditLogEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs.slice(0, MAX_LOGS)))
  } catch {
    // storage unavailable
  }
}

export function appendAuditLog(
  prev: AuditLogEntry[],
  input: Omit<AuditLogEntry, 'id' | 'timestamp'>,
): AuditLogEntry[] {
  const entry: AuditLogEntry = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    ...input,
  }
  const next = [entry, ...prev].slice(0, MAX_LOGS)
  saveAuditLogs(next)
  return next
}

export function exportAuditLogsCsv(logs: AuditLogEntry[]): string {
  const headers = [
    'Zaman',
    'Kullanici_ID',
    'Kullanici',
    'Rol',
    'Kategori',
    'Islem',
    'Hedef_Tipi',
    'Hedef_ID',
    'Hedef_Etiket',
    'Onem',
    'Detay',
  ]
  const esc = (v?: string) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const rows = logs.map((l) =>
    [
      l.timestamp,
      l.actorId,
      l.actorName,
      l.actorRole,
      l.category,
      l.action,
      l.targetType,
      l.targetId,
      l.targetLabel,
      l.severity,
      l.details,
    ]
      .map(esc)
      .join(','),
  )
  return [headers.join(','), ...rows].join('\n')
}