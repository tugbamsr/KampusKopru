import React, { useEffect, useMemo, useRef, useState } from 'react'

export type CheckInRole = 'Öğrenci' | 'Mezun' | 'Üniversite Yöneticisi'

export interface CheckInEventItem {
  id: string
  title: string
  place: string
  dateLabel: string
  hour: string
}

export interface AttendanceRecord {
  id: string
  eventId: string
  eventTitle: string
  userId: string
  participantName: string
  participantRole: CheckInRole
  token: string
  checkedInAt: string
  method: 'camera-qr' | 'qr-check-in' | 'manual-token'
}

interface EventQrCheckInPanelProps {
  role: CheckInRole
  currentUserId: string
  currentUserName: string
  events: CheckInEventItem[]
  onAnnounce?: (msg: string, error?: boolean) => void
}

type BarcodeFormatCandidate = { rawValue?: string }
type DetectorInstance = { detect: (source: HTMLVideoElement) => Promise<BarcodeFormatCandidate[]> }
type DetectorConstructor = new (opts: { formats: string[] }) => DetectorInstance

const STORAGE_KEY = 'kk_event_qr_attendance_v1'

function makeToken(eventId: string): string {
  return `KK-${eventId.toUpperCase()}-2026`
}

function buildMatrix(value: string, size = 21): boolean[][] {
  let hash = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false),
  )

  const placeFinder = (ox: number, oy: number) => {
    for (let y = -1; y <= 7; y += 1) {
      for (let x = -1; x <= 7; x += 1) {
        const px = ox + x
        const py = oy + y
        if (px < 0 || py < 0 || px >= size || py >= size) continue
        const onBorder = x === -1 || x === 7 || y === -1 || y === 7
        const outer = x === 0 || x === 6 || y === 0 || y === 6
        const inner = x >= 2 && x <= 4 && y >= 2 && y <= 4
        grid[py][px] = !onBorder && (outer || inner)
      }
    }
  }

  placeFinder(0, 0)
  placeFinder(size - 7, 0)
  placeFinder(0, size - 7)

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (grid[y][x]) continue
      const inFinderZone =
        (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8)
      if (inFinderZone) continue
      const mixed = (hash >>> ((x + y) % 24)) ^ (x * 31 + y * 17)
      grid[y][x] = (mixed & 1) === 1
    }
  }

  return grid
}

function QrSvg({ payload }: { payload: string }) {
  const size = 21
  const matrix = useMemo(() => buildMatrix(payload, size), [payload])

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={156}
      height={156}
      role="img"
      aria-label={`Etkinlik QR kodu: ${payload}`}
      className="rounded-xl border border-line bg-white p-2"
    >
      {matrix.map((row, y) =>
        row.map((cell, x) =>
          cell ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#142d4e" /> : null,
        ),
      )}
    </svg>
  )
}

function loadAttendance(): AttendanceRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function csvCell(v: string): string {
  return `"${v.replace(/"/g, '""')}"`
}

function extractToken(rawValue: string): string {
  const trimmed = rawValue.trim()
  try {
    const parsed = JSON.parse(trimmed) as { token?: string; eventId?: string }
    if (typeof parsed.token === 'string' && parsed.token.trim()) return parsed.token.trim()
    if (typeof parsed.eventId === 'string' && parsed.eventId.trim()) return makeToken(parsed.eventId)
  } catch {
    // düz metin/kod olabilir
  }
  return trimmed
}

export function EventQrCheckInPanel({
  role,
  currentUserId,
  currentUserName,
  events,
  onAnnounce,
}: EventQrCheckInPanelProps) {
  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id ?? 'e1')
  const [records, setRecords] = useState<AttendanceRecord[]>(loadAttendance)
  const [tokenInput, setTokenInput] = useState<string>(() => makeToken(events[0]?.id ?? 'e1'))
  const [reportEventFilter, setReportEventFilter] = useState<string>('all')
  const [cameraOpen, setCameraOpen] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [lastScanned, setLastScanned] = useState('')

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number | null>(null)

  const isAdmin = role === 'Üniversite Yöneticisi'
  const selectedEvent = events.find((e) => e.id === selectedEventId) ?? events[0]
  const activeToken = selectedEvent ? makeToken(selectedEvent.id) : 'KK-E1-2026'
  const qrPayload = JSON.stringify({ app: 'KampusKopru', eventId: selectedEvent?.id, token: activeToken })

  useEffect(() => {
    if (selectedEvent) {
      setTokenInput(makeToken(selectedEvent.id))
    }
  }, [selectedEvent?.id])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
    } catch {
      // storage unavailable
    }
  }, [records])

  const alreadyCheckedIn = useMemo(
    () =>
      selectedEvent
        ? records.some((r) => r.eventId === selectedEvent.id && r.userId === currentUserId)
        : false,
    [records, selectedEvent, currentUserId],
  )

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setCameraOpen(false)
  }

  useEffect(() => () => stopCamera(), [])

  const recordAttendance = (
    method: AttendanceRecord['method'],
    scannedToken: string,
    requireMatch: boolean,
  ) => {
    if (!selectedEvent) return false

    const normalized = scannedToken.trim().toUpperCase()
    if (requireMatch && normalized !== activeToken.toUpperCase()) {
      onAnnounce?.(`Geçersiz etkinlik kodu (${normalized || 'boş'}). Beklenen: ${activeToken}`, true)
      return false
    }

    if (alreadyCheckedIn) {
      onAnnounce?.('Bu etkinlik için katılım girişin zaten kaydedilmiş.')
      return true
    }

    const next: AttendanceRecord = {
      id: `att-${Date.now()}`,
      eventId: selectedEvent.id,
      eventTitle: selectedEvent.title,
      userId: currentUserId,
      participantName: currentUserName,
      participantRole: role,
      token: activeToken,
      checkedInAt: new Date().toLocaleString('tr-TR'),
      method,
    }

    setRecords((prev) => [next, ...prev])
    onAnnounce?.(`${selectedEvent.title} etkinliğine katılımın kaydedildi.`)
    return true
  }

  const startCamera = async () => {
    setCameraError('')
    setLastScanned('')

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Bu tarayıcı kamera erişimini desteklemiyor. Alttaki kodla girişi kullanabilirsin.')
      return
    }

    const DetectorCtor = (window as unknown as { BarcodeDetector?: DetectorConstructor }).BarcodeDetector
    if (!DetectorCtor) {
      setCameraError(
        'Bu tarayıcıda dahili QR BarcodeDetector bulunamadı. Kamera açılır ama otomatik okuma için Chrome/Edge veya kod girişini kullan.',
      )
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      streamRef.current = stream
      setCameraOpen(true)

      requestAnimationFrame(async () => {
        const video = videoRef.current
        if (!video) return
        video.srcObject = stream
        await video.play()

        if (!DetectorCtor) return
        const detector = new DetectorCtor({ formats: ['qr_code'] })

        const scanFrame = async () => {
          if (!streamRef.current || !videoRef.current) return
          if (videoRef.current.readyState >= 2) {
            try {
              const results = await detector.detect(videoRef.current)
              const raw = results[0]?.rawValue
              if (raw) {
                const parsedToken = extractToken(raw)
                setLastScanned(parsedToken)
                setTokenInput(parsedToken)
                const ok = recordAttendance('camera-qr', parsedToken, true)
                if (ok) {
                  stopCamera()
                  return
                }
              }
            } catch {
              // kare okunamadı, devam et
            }
          }
          rafRef.current = requestAnimationFrame(scanFrame)
        }

        rafRef.current = requestAnimationFrame(scanFrame)
      })
    } catch {
      setCameraError('Kamera açılamadı. Tarayıcı kamera iznini veya HTTPS/localhost bağlantısını kontrol et.')
      stopCamera()
    }
  }

  const filteredRecords = useMemo(
    () =>
      reportEventFilter === 'all'
        ? records
        : records.filter((r) => r.eventId === reportEventFilter),
    [records, reportEventFilter],
  )

  const exportCsv = () => {
    if (!isAdmin) return
    const headers = ['Etkinlik', 'Katilimci', 'Rol', 'Kod', 'Giris Zamani', 'Yontem']
    const rows = filteredRecords.map((r) => [
      csvCell(r.eventTitle),
      csvCell(r.participantName),
      csvCell(r.participantRole),
      csvCell(r.token),
      csvCell(r.checkedInAt),
      csvCell(r.method),
    ])
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n')
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `katilim-raporu-${reportEventFilter}.csv`
    link.click()
    URL.revokeObjectURL(url)
    onAnnounce?.('Katılım raporu CSV olarak indirildi.')
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold tracking-[-.035em]">QR Kodlu Etkinlik Katılımı</h2>
          <p className="mt-1 text-sm text-muted">
            Kamerayı açarak QR kodu okut veya etkinlik koduyla giriş yap; yönetici katılım raporunu indir.
          </p>
        </div>
        <span className="rounded-full bg-[#eaf2fc] px-3 py-1 text-xs font-extrabold text-[#204f83]">
          {records.length} katılım
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center gap-2 rounded-xl border border-line bg-canvas p-4">
          <QrSvg payload={qrPayload} />
          <span className="rounded-md bg-white px-2.5 py-1 font-mono text-xs font-bold text-navy">
            {activeToken}
          </span>
        </div>

        <div className="grid gap-3">
          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Etkinlik Seç
            <select
              className="min-h-11 rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium text-navy"
              value={selectedEvent?.id ?? ''}
              onChange={(e) => {
                stopCamera()
                setSelectedEventId(e.target.value)
              }}
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.dateLabel} · {ev.hour})
                </option>
              ))}
            </select>
          </label>

          {selectedEvent && (
            <p className="text-xs font-semibold text-muted">
              {selectedEvent.place} · {selectedEvent.dateLabel} · {selectedEvent.hour}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {!cameraOpen ? (
              <button
                type="button"
                disabled={alreadyCheckedIn}
                onClick={startCamera}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 py-2.5 text-sm font-extrabold text-white hover:bg-navy disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-muted"
              >
                {alreadyCheckedIn ? 'Katılım Kaydedildi' : 'QR Kamerayı Aç'}
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-extrabold text-navy hover:bg-canvas"
              >
                Kamerayı Kapat
              </button>
            )}
          </div>

          {cameraOpen && (
            <div className="overflow-hidden rounded-xl border border-line bg-navy p-2">
              <video
                ref={videoRef}
                playsInline
                muted
                className="max-h-64 w-full rounded-lg bg-black object-cover"
              />
              <p className="mt-2 text-xs font-semibold text-[#deedff]">
                QR kodu çerçeveye tut{lastScanned ? ` · Son okunan: ${lastScanned}` : '...'}
              </p>
            </div>
          )}

          {cameraError && (
            <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
              {cameraError}
            </p>
          )}

          <div className="grid gap-2 rounded-xl border border-line bg-canvas p-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Alternatif: Etkinlik Kodu ile Giriş
              <input
                className="min-h-11 rounded-xl border border-line bg-white px-3 py-2 font-mono text-sm text-navy"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Örn. KK-E1-2026"
              />
            </label>
            <button
              type="button"
              disabled={alreadyCheckedIn}
              onClick={() => recordAttendance('manual-token', tokenInput, true)}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-extrabold text-brand hover:bg-blue-50 disabled:cursor-not-allowed disabled:text-muted"
            >
              Kodla Giriş
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-line pt-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-navy">
            {isAdmin ? 'Yönetici Katılım Raporu' : 'Katılım Geçmişim'}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <>
                <select
                  aria-label="Rapor etkinlik filtresi"
                  className="min-h-10 rounded-xl border border-line bg-white px-3 text-xs font-bold text-navy"
                  value={reportEventFilter}
                  onChange={(e) => setReportEventFilter(e.target.value)}
                >
                  <option value="all">Tüm Etkinlikler</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={exportCsv}
                  disabled={!filteredRecords.length}
                  className="inline-flex min-h-10 items-center justify-center rounded-xl bg-brand px-3.5 text-xs font-extrabold text-white hover:bg-navy disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-muted"
                >
                  CSV Rapor İndir
                </button>
              </>
            )}
          </div>
        </div>

        {filteredRecords.length ? (
          <div className="divide-y divide-line rounded-xl border border-line">
            {filteredRecords.map((rec) => (
              <div key={rec.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <div>
                  <strong className="font-extrabold text-navy">{rec.eventTitle}</strong>
                  <span className="ml-2 text-xs text-muted">
                    {rec.participantName} ({rec.participantRole})
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-extrabold text-emerald-800">
                    {rec.method === 'camera-qr' ? 'Kamera QR' : rec.method === 'qr-check-in' ? 'QR Giriş' : 'Kod Giriş'}
                  </span>
                  <span>{rec.checkedInAt}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-muted">
            Henüz katılım kaydı bulunmuyor.
          </p>
        )}
      </div>
    </section>
  )
}