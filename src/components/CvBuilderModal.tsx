import React, { useEffect, useRef, useState } from 'react'

export type CvData = {
  fullName: string
  headline: string
  email: string
  phone: string
  city: string
  university: string
  department: string
  classYear: string
  gradYear: string
  summary: string
  skills: string
  verifiedSkills: string[]
  languages: string
  experience: string
  projects: string
  certifications: string
}

const STORAGE_KEY = 'kampuskopru-cv-draft'

export function loadCvDraft(defaults: Partial<CvData>): CvData {
  const base: CvData = {
    fullName: defaults.fullName ?? '',
    headline: defaults.headline ?? 'Yönetim Bilişim Sistemleri Öğrencisi',
    email: defaults.email ?? '',
    phone: defaults.phone ?? '',
    city: defaults.city ?? 'Bilecik',
    university: defaults.university ?? 'Bilecik Şeyh Edebali Üniversitesi',
    department: defaults.department ?? '',
    classYear: defaults.classYear ?? '',
    gradYear: defaults.gradYear ?? '',
    summary: defaults.summary ?? '',
    skills: defaults.skills ?? '',
    verifiedSkills: Array.isArray(defaults.verifiedSkills) ? defaults.verifiedSkills : [],
    languages: defaults.languages ?? 'Türkçe (Ana dil), İngilizce (B1)',
    experience: defaults.experience ?? '',
    projects: defaults.projects ?? '',
    certifications: defaults.certifications ?? '',
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return base
    const parsed = JSON.parse(raw) as Partial<CvData>
    return {
      ...base,
      ...parsed,
      verifiedSkills:
        Array.isArray(parsed.verifiedSkills) && parsed.verifiedSkills.length > 0
          ? parsed.verifiedSkills
          : base.verifiedSkills,
    }
  } catch {
    return base
  }
}

function splitLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

function splitChips(text: string): string[] {
  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function CvBuilderModal({
  initialData,
  onClose,
  onSyncProfileCv,
  onAnnounce,
}: {
  initialData: Partial<CvData>
  onClose: () => void
  onSyncProfileCv?: (cvText: string) => void
  onAnnounce?: (message: string) => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const [data, setData] = useState<CvData>(() => loadCvDraft(initialData))

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => {
      if (dialog?.open) dialog.close()
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      /* storage unavailable */
    }
  }, [data])

  const setField = <K extends keyof CvData>(key: K, value: CvData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }))
  }

  const handleDownloadPdf = () => {
    const node = previewRef.current
    if (!node) return
    const printWin = window.open('', '_blank', 'width=900,height=1100')
    if (!printWin) {
      onAnnounce?.('Açılır pencere engellendi; tarayıcıdan izin verip tekrar dene.')
      return
    }

    const safeTitle = `${data.fullName || 'Ogrenci'}-CV`.replace(/[^\w\-\u00C0-\u024F ]+/g, '')
    printWin.document.write(`<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <title>${safeTitle}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      color: #0f172a;
      background: #fff;
      font-size: 10.5pt;
      line-height: 1.48;
    }
    .cv-header {
      border-bottom: 2px solid #1d4ed8;
      padding-bottom: 10px;
      margin-bottom: 14px;
    }
    .cv-name { font-size: 20pt; font-weight: 800; margin: 0; }
    .cv-headline { color: #1d4ed8; font-weight: 700; margin: 2px 0 6px; }
    .cv-meta { color: #475569; font-size: 9pt; display: flex; flex-wrap: wrap; gap: 10px; }
    h2, h4 {
      font-size: 10pt;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #1d4ed8;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 3px;
      margin: 14px 0 6px;
    }
    ul { margin: 4px 0 0; padding-left: 18px; }
    li { margin-bottom: 3px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
    .chip {
      background: #eff6ff;
      color: #1e40af;
      border-radius: 999px;
      padding: 2px 9px;
      font-size: 8.8pt;
      font-weight: 600;
    }
    .chip-verified {
      background: #ecfdf5;
      color: #065f46;
    }
  </style>
</head>
<body>
  ${node.innerHTML}
  <script>
    window.onload = function () {
      window.focus();
      window.print();
      window.onafterprint = function () { window.close(); };
    };
  </script>
</body>
</html>`)
    printWin.document.close()
    onAnnounce?.('PDF yazdırma penceresi açıldı; "PDF olarak kaydet"i seçebilirsin.')
  }

  const handleSaveToProfile = () => {
    const summaryBlock = [
      data.headline && `Unvan: ${data.headline}`,
      data.summary && `Özet: ${data.summary}`,
      data.experience && `Deneyim:\n${data.experience}`,
      data.projects && `Projeler:\n${data.projects}`,
      data.verifiedSkills.length > 0 && `Doğrulanmış Yetkinlikler: ${data.verifiedSkills.join(', ')}`,
      data.skills && `Yetenekler: ${data.skills}`,
    ]
      .filter(Boolean)
      .join('\n\n')
    onSyncProfileCv?.(summaryBlock)
    onAnnounce?.('CV özeti profilindeki özgeçmiş alanına aktarıldı.')
  }

  const inputClass =
    'min-h-10 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy placeholder:text-muted'

  const skills = splitChips(data.skills)
  const verifiedSkills = data.verifiedSkills ?? []
  const expLines = splitLines(data.experience)
  const projLines = splitLines(data.projects)
  const certLines = splitLines(data.certifications)

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cv-builder-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-0 m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-6xl overflow-auto rounded-2xl border border-line bg-canvas p-0 text-navy shadow-2xl backdrop:bg-navy/55"
    >
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-5 py-3.5">
        <div>
          <h2 id="cv-builder-title" className="text-lg font-extrabold tracking-tight">
            CV Oluşturucu
          </h2>
          <p className="text-xs font-medium text-muted">
            Bilgilerini doldur, sağdaki önizlemeyi kontrol et ve A4 PDF olarak indir.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onSyncProfileCv && (
            <button
              type="button"
              onClick={handleSaveToProfile}
              className="inline-flex min-h-10 items-center rounded-xl border border-line bg-white px-3.5 text-xs font-extrabold text-brand hover:bg-blue-50"
            >
              Profile Aktar
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex min-h-10 items-center rounded-xl bg-brand px-4 text-xs font-extrabold text-white hover:bg-navy"
          >
            PDF Olarak İndir
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-10 items-center rounded-xl border border-line bg-white px-3 text-xs font-extrabold text-muted hover:bg-canvas"
          >
            Kapat
          </button>
        </div>
      </div>

      <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="grid content-start gap-3 rounded-2xl border border-line bg-white p-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-xs font-extrabold">
              Ad Soyad
              <input className={inputClass} value={data.fullName} onChange={(e) => setField('fullName', e.target.value)} placeholder="Örn. Ayşe Yıldız" />
            </label>
            <label className="grid gap-1 text-xs font-extrabold">
              Hedef Unvan
              <input className={inputClass} value={data.headline} onChange={(e) => setField('headline', e.target.value)} placeholder="Örn. Junior Veri Analisti" />
            </label>
            <label className="grid gap-1 text-xs font-extrabold">
              E-posta
              <input className={inputClass} type="email" value={data.email} onChange={(e) => setField('email', e.target.value)} placeholder="ad@ogr.edu.tr" />
            </label>
            <label className="grid gap-1 text-xs font-extrabold">
              Telefon
              <input className={inputClass} value={data.phone} onChange={(e) => setField('phone', e.target.value)} placeholder="05XX XXX XX XX" />
            </label>
            <label className="grid gap-1 text-xs font-extrabold">
              Üniversite
              <input className={inputClass} value={data.university} onChange={(e) => setField('university', e.target.value)} />
            </label>
            <label className="grid gap-1 text-xs font-extrabold">
              Bölüm
              <input className={inputClass} value={data.department} onChange={(e) => setField('department', e.target.value)} placeholder="Örn. Yönetim Bilişim Sistemleri" />
            </label>
            <label className="grid gap-1 text-xs font-extrabold">
              Sınıf / Dönem
              <input className={inputClass} value={data.classYear} onChange={(e) => setField('classYear', e.target.value)} placeholder="Örn. 4. Sınıf" />
            </label>
            <label className="grid gap-1 text-xs font-extrabold">
              Tahmini Mezuniyet / Şehir
              <div className="grid grid-cols-2 gap-2">
                <input className={inputClass} value={data.gradYear} onChange={(e) => setField('gradYear', e.target.value)} placeholder="2027" />
                <input className={inputClass} value={data.city} onChange={(e) => setField('city', e.target.value)} placeholder="Bursa" />
              </div>
            </label>
          </div>

          <label className="grid gap-1 text-xs font-extrabold">
            Kısa Özet
            <textarea className={inputClass} rows={2} value={data.summary} onChange={(e) => setField('summary', e.target.value)} placeholder="Kariyer hedefin ve öne çıkan güçlü yönlerin..." />
          </label>

          <label className="grid gap-1 text-xs font-extrabold">
            Yetenekler (virgülle ayır)
            <input className={inputClass} value={data.skills} onChange={(e) => setField('skills', e.target.value)} placeholder="Python, SQL, Docker, Figma" />
          </label>

          {verifiedSkills.length > 0 && (
            <div className="grid gap-1 text-xs font-extrabold">
              <span>Doğrulanmış Yetkinlikler</span>
              <div className="flex flex-wrap gap-1.5">
                {verifiedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800"
                  >
                    ✓ {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          <label className="grid gap-1 text-xs font-extrabold">
            Diller
            <input className={inputClass} value={data.languages} onChange={(e) => setField('languages', e.target.value)} />
          </label>

          <label className="grid gap-1 text-xs font-extrabold">
            Deneyim / Staj (her satır bir madde)
            <textarea className={inputClass} rows={3} value={data.experience} onChange={(e) => setField('experience', e.target.value)} placeholder="Stajyer — Şirket Adı (2026): Kısa etki veya sorumluluk" />
          </label>

          <label className="grid gap-1 text-xs font-extrabold">
            Projeler (her satır bir madde)
            <textarea className={inputClass} rows={3} value={data.projects} onChange={(e) => setField('projects', e.target.value)} placeholder="KampüsKöprü: React ve Supabase tabanlı mentorluk platformu" />
          </label>

          <label className="grid gap-1 text-xs font-extrabold">
            Sertifikalar / Kulüpler (her satır bir madde)
            <textarea className={inputClass} rows={2} value={data.certifications} onChange={(e) => setField('certifications', e.target.value)} placeholder="Sosyal Medya Komitesi Başkanı — Endüstri 4.0 ve Siber Güvenlik Kulübü" />
          </label>
        </form>

        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <div ref={previewRef}>
            <div className="cv-header border-b-2 border-brand pb-3">
              <h3 className="cv-name text-2xl font-extrabold text-navy">{data.fullName || 'Ad Soyad'}</h3>
              {data.headline && <p className="cv-headline text-sm font-bold text-brand">{data.headline}</p>}
              <div className="cv-meta mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                {data.email && <span>{data.email}</span>}
                {data.phone && <span>{data.phone}</span>}
                {data.city && <span>{data.city}</span>}
              </div>
            </div>

            {data.summary && (
              <section className="mt-4">
                <h4 className="border-b border-line pb-1 text-xs font-extrabold tracking-wider text-brand uppercase">Özet</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-navy">{data.summary}</p>
              </section>
            )}

            <section className="mt-4">
              <h4 className="border-b border-line pb-1 text-xs font-extrabold tracking-wider text-brand uppercase">Eğitim</h4>
              <p className="mt-1.5 text-sm font-bold text-navy">
                {data.university || 'Üniversite'} — {data.department || 'Bölüm'}
              </p>
              <p className="text-xs text-muted">
                {[data.classYear, data.gradYear && `Mezuniyet: ${data.gradYear}`].filter(Boolean).join(' · ')}
              </p>
            </section>

            {expLines.length > 0 && (
              <section className="mt-4">
                <h4 className="border-b border-line pb-1 text-xs font-extrabold tracking-wider text-brand uppercase">Deneyim</h4>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-navy">
                  {expLines.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </section>
            )}

            {projLines.length > 0 && (
              <section className="mt-4">
                <h4 className="border-b border-line pb-1 text-xs font-extrabold tracking-wider text-brand uppercase">Projeler</h4>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-navy">
                  {projLines.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </section>
            )}

            {verifiedSkills.length > 0 && (
              <section className="mt-4">
                <h4 className="border-b border-line pb-1 text-xs font-extrabold tracking-wider text-brand uppercase">
                  Doğrulanmış Yetkinlikler
                </h4>
                <div className="chips mt-2 flex flex-wrap gap-1.5">
                  {verifiedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="chip chip-verified rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800"
                    >
                      ✓ {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {skills.length > 0 && (
              <section className="mt-4">
                <h4 className="border-b border-line pb-1 text-xs font-extrabold tracking-wider text-brand uppercase">Yetenekler</h4>
                <div className="chips mt-2 flex flex-wrap gap-1.5">
                  {skills.map((skill) => (
                    <span key={skill} className="chip rounded-full bg-[#eaf2fc] px-2.5 py-0.5 text-xs font-bold text-brand">
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {certLines.length > 0 && (
              <section className="mt-4">
                <h4 className="border-b border-line pb-1 text-xs font-extrabold tracking-wider text-brand uppercase">Sertifikalar ve Topluluk</h4>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-navy">
                  {certLines.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </section>
            )}

            {data.languages && (
              <section className="mt-4">
                <h4 className="border-b border-line pb-1 text-xs font-extrabold tracking-wider text-brand uppercase">Diller</h4>
                <p className="mt-1.5 text-sm text-navy">{data.languages}</p>
              </section>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}