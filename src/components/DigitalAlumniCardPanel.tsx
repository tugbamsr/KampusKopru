import { useMemo, useState } from 'react'
import type { VerificationStatus } from '../lib/alumniVerification'
import {
  buildDigitalCard,
  verifyDigitalCard,
  type CardCheckLog,
  type DigitalAlumniCard,
} from '../lib/digitalAlumniCard'

function QrMatrix({ payload }: { payload: string }) {
  const size = 21
  const matrix = useMemo(() => {
    let seed = 2166136261
    for (let i = 0; i < payload.length; i += 1) {
      seed ^= payload.charCodeAt(i)
      seed = Math.imul(seed, 16777619)
    }

    const isFinder = (r: number, c: number) => {
      const boxes = [
        [0, 0],
        [0, size - 7],
        [size - 7, 0],
      ]
      return boxes.some(([br, bc]) => {
        const dr = r - br
        const dc = c - bc
        if (dr < 0 || dr >= 7 || dc < 0 || dc >= 7) return false
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6
        const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4
        return onBorder || inCenter
      })
    }

    const cells: boolean[][] = []
    for (let r = 0; r < size; r += 1) {
      const row: boolean[] = []
      for (let c = 0; c < size; c += 1) {
        if (isFinder(r, c)) {
          row.push(true)
        } else {
          seed = Math.imul(seed ^ (r * 131 + c * 17 + 1), 1664525) + 1013904223
          row.push(((seed >>> 24) & 1) === 1)
        }
      }
      cells.push(row)
    }
    return cells
  }, [payload])

  return (
    <svg
      role="img"
      aria-label="Dijital mezun kartı QR kodu"
      viewBox={`0 0 ${size} ${size}`}
      className="size-36 shrink-0 rounded-xl border border-line bg-white p-2"
    >
      {matrix.map((row, r) =>
        row.map((dark, c) =>
          dark ? (
            <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#142d4e" />
          ) : null,
        ),
      )}
    </svg>
  )
}

type Props = {
  role: 'Öğrenci' | 'Mezun' | 'Üniversite Yöneticisi'
  currentUserId: string
  currentUserName: string
  profile: {
    email?: string
    department: string
    gradYear?: number
    company?: string
    profession?: string
    city?: string
  }
  verificationStatus: VerificationStatus
  registry: Record<string, DigitalAlumniCard>
  checkLogs: CardCheckLog[]
  onIssueCard: (card: DigitalAlumniCard) => void
  onRecordCheck: (log: CardCheckLog) => void
  onAnnounce: (msg: string, error?: boolean) => void
}

export function DigitalAlumniCardPanel({
  role,
  currentUserId,
  currentUserName,
  profile,
  verificationStatus,
  registry,
  checkLogs,
  onIssueCard,
  onRecordCheck,
  onAnnounce,
}: Props) {
  const existingCard = registry[currentUserId]
  const [verifyInput, setVerifyInput] = useState('')
  const [verifyResult, setVerifyResult] = useState<ReturnType<typeof verifyDigitalCard> | null>(null)

  const handleIssue = () => {
    if (verificationStatus !== 'verified') {
      onAnnounce('Dijital mezun kartı yalnızca doğrulanmış mezunlara verilir.', true)
      return
    }
    const card = buildDigitalCard({
      alumniId: currentUserId,
      fullName: currentUserName,
      email: profile.email || 'mezun@kampuskopru.edu.tr',
      department: profile.department,
      gradYear: profile.gradYear,
      company: profile.company,
      profession: profile.profession,
      city: profile.city,
      verificationStatus,
    })
    onIssueCard(card)
    setVerifyInput(card.cardId)
    onAnnounce(`Dijital mezun kartı oluşturuldu: ${card.cardId}`)
  }

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      onAnnounce(`${label} panoya kopyalandı.`)
    } catch {
      onAnnounce('Kopyalama bu tarayıcıda desteklenmiyor.', true)
    }
  }

  const handleVerify = () => {
    const res = verifyDigitalCard(verifyInput, registry)
    setVerifyResult(res)
    const targetCardId = (res.card?.cardId ?? verifyInput.trim().toUpperCase()) || 'BİLİNMEYEN'
    onRecordCheck({
      id: `chk-${Date.now()}`,
      cardId: targetCardId,
      holderName: res.card?.fullName ?? 'Kayıt Bulunamadı',
      valid: res.valid,
      reason: res.reason,
      checkedBy: currentUserName,
      checkedAt: res.checkedAt,
    })
    onAnnounce(res.reason, !res.valid)
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold tracking-[-.035em] text-navy">Dijital Mezun Kartı</h2>
          <p className="mt-1 text-sm text-muted">
            Doğrulanmış mezunlara QR kodlu dijital kart verilir; etkinlik, kampüs veya İK doğrulamalarında anlık kontrol edilir.
          </p>
        </div>
        {role === 'Mezun' && verificationStatus === 'verified' && (
          <button
            type="button"
            onClick={handleIssue}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 py-2 text-sm font-extrabold text-white hover:bg-navy"
          >
            {existingCard ? 'Kartı Yenile' : 'Dijital Kart Oluştur'}
          </button>
        )}
      </div>

      {role === 'Mezun' && verificationStatus !== 'verified' && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-extrabold">Kart henüz aktif değil</p>
          <p className="mt-1">
            QR kodlu dijital mezun kartı alabilmek için yukarıdaki <strong>Mezun Bağlantı Doğrulaması</strong> bölümünden yönetici onayı almalısın.
          </p>
        </div>
      )}

      {existingCard && role === 'Mezun' && (
        <div className="mt-5 grid gap-5 rounded-2xl bg-[linear-gradient(125deg,#142d4e_0%,#1c497c_62%,#2463a6_100%)] p-5 text-white md:grid-cols-[1fr_auto] md:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold tracking-wider">
                KAMPÜSKÖPRÜ DİJİTAL MEZUN KARTI
              </span>
              <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-xs font-extrabold text-emerald-100">
                {existingCard.cardStatus === 'active' ? 'Aktif Üyelik' : 'Beklemede'}
              </span>
            </div>
            <h3 className="text-2xl font-extrabold tracking-tight">{existingCard.fullName}</h3>
            <p className="text-sm text-[#dcebff]">
              {existingCard.department}
              {existingCard.gradYear ? ` · Mezuniyet: ${existingCard.gradYear}` : ''}
              {existingCard.company ? ` · ${existingCard.company}` : ''}
            </p>
            <p className="font-mono text-xs text-[#b9d7fa]">
              Kart No: {existingCard.cardId} · Geçerlilik: {existingCard.validThrough}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleCopy(existingCard.cardId, 'Kart kodu')}
                className="inline-flex min-h-10 items-center rounded-xl bg-white px-3.5 py-1.5 text-xs font-extrabold text-navy hover:bg-[#e4f0ff]"
              >
                Kart Kodunu Kopyala
              </button>
              <button
                type="button"
                onClick={() => handleCopy(existingCard.qrPayload, 'QR verisi')}
                className="inline-flex min-h-10 items-center rounded-xl border border-white/40 bg-white/10 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-white/20"
              >
                QR Payload Kopyala
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-10 items-center rounded-xl border border-white/40 bg-white/10 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-white/20"
              >
                Yazdır / PDF
              </button>
            </div>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <QrMatrix payload={existingCard.qrPayload} />
            <span className="font-mono text-[11px] text-[#dcebff]">{existingCard.cardId}</span>
          </div>
        </div>
      )}

      <div className="mt-6 border-t border-line pt-5">
        <h3 className="text-base font-extrabold text-navy">Kart & Üyelik Doğrulayıcı</h3>
        <p className="mt-1 text-sm text-muted">
          Kart numarasını (örn. <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs">KK-XXXXXX</code>) veya QR JSON verisini yapıştırarak mezuniyet ve üyelik durumunu doğrula.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            aria-label="Kart kodu veya QR verisi"
            value={verifyInput}
            onChange={(e) => setVerifyInput(e.target.value)}
            placeholder="Kart kodu veya QR payload gir"
            className="min-h-11 flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy"
          />
          <button
            type="button"
            onClick={handleVerify}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-navy px-5 py-2 text-sm font-extrabold text-white hover:bg-brand"
          >
            Doğrula
          </button>
        </div>

        {verifyResult && (
          <div
            role="status"
            className={`mt-3 rounded-xl border p-3.5 text-sm ${
              verifyResult.valid
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-amber-200 bg-amber-50 text-amber-950'
            }`}
          >
            <p className="font-extrabold">{verifyResult.reason}</p>
            {verifyResult.card && (
              <p className="mt-1 text-xs">
                {verifyResult.card.fullName} · {verifyResult.card.department}
                {verifyResult.card.gradYear ? ` (${verifyResult.card.gradYear})` : ''} · Kart: {verifyResult.card.cardId} · Kontrol: {verifyResult.checkedAt}
              </p>
            )}
          </div>
        )}

        {checkLogs.length > 0 && (
          <div className="mt-4">
            <h4 className="text-xs font-extrabold tracking-wider text-muted uppercase">Son Doğrulama Kayıtları</h4>
            <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
              {checkLogs.slice(0, 5).map((log) => (
                <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs">
                  <span>
                    <strong className="text-navy">{log.cardId}</strong> · {log.holderName} · {log.reason}
                  </span>
                  <span className="text-muted">{log.checkedAt}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}