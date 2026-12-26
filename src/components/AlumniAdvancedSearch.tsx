import React from 'react'

export interface AlumniFilterValues {
  query: string
  city: string
  industry: string
  company: string
  department: string
  skill: string
}

interface Props {
  values: AlumniFilterValues
  options: {
    cities: string[]
    industries: string[]
    companies: string[]
    departments: string[]
    skills: string[]
  }
  resultCount: number
  onChange: (next: Partial<AlumniFilterValues>) => void
  onReset: () => void
}

const field =
  'min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy placeholder:text-muted focus:border-brand focus:outline-none'

export function AlumniAdvancedSearch({
  values,
  options,
  resultCount,
  onChange,
  onReset,
}: Props) {
  const hasFilter = Boolean(
    values.query.trim() ||
      values.city ||
      values.industry ||
      values.company ||
      values.department ||
      values.skill,
  )

  return (
    <div className="mt-4 grid gap-3">
      <div className="grid gap-3 md:grid-cols-[1.6fr_1fr_1fr]">
        <label className="grid gap-1.5 text-sm font-extrabold">
          Hızlı Arama
          <input
            type="search"
            className={field}
            value={values.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder="İsim, şirket, bölüm veya yetenek ara..."
          />
        </label>

        <label className="grid gap-1.5 text-sm font-extrabold">
          Şehir
          <select
            className={field}
            value={values.city}
            onChange={(e) => onChange({ city: e.target.value })}
          >
            <option value="">Tüm şehirler</option>
            {options.cities.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-sm font-extrabold">
          Sektör
          <select
            className={field}
            value={values.industry}
            onChange={(e) => onChange({ industry: e.target.value })}
          >
            <option value="">Tüm sektörler</option>
            {options.industries.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1.5 text-sm font-extrabold">
          Şirket
          <select
            className={field}
            value={values.company}
            onChange={(e) => onChange({ company: e.target.value })}
          >
            <option value="">Tüm şirketler</option>
            {options.companies.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-sm font-extrabold">
          Bölüm
          <select
            className={field}
            value={values.department}
            onChange={(e) => onChange({ department: e.target.value })}
          >
            <option value="">Tüm bölümler</option>
            {options.departments.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-sm font-extrabold">
          Yetenek
          <select
            className={field}
            value={values.skill}
            onChange={(e) => onChange({ skill: e.target.value })}
          >
            <option value="">Tüm yetenekler</option>
            {options.skills.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <p className="text-xs font-bold text-muted">
          Seçili kriterlere uyan <strong className="text-navy">{resultCount}</strong> mezun listeleniyor.
        </p>
        {hasFilter && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-9 items-center rounded-lg border border-line bg-white px-3 text-xs font-extrabold text-brand hover:bg-blue-50"
          >
            Tüm Filtreleri Temizle
          </button>
        )}
      </div>
    </div>
  )
}