import React, { useMemo, useState } from 'react'
import type { AlumniGroup, AlumniMeetup, GroupKind, MeetupFormat } from '../lib/alumniGroups'

const GROUP_KINDS: GroupKind[] = ['Mezuniyet Yılı', 'Bölüm', 'Sınıf / Dönem']

type Props = {
  groups: AlumniGroup[]
  meetups: AlumniMeetup[]
  currentUserId: string
  defaultOwnerName: string
  defaultDepartment: string
  defaultCity?: string
  defaultGradYear?: number
  defaultClassYear?: string
  canCreateGroup: boolean
  onCreateGroup: (input: {
    name: string
    kind: GroupKind
    tagValue: string
    city: string
    description: string
  }) => void
  onToggleJoinGroup: (groupId: string) => void
  onCreateMeetup: (input: {
    groupId: string
    title: string
    format: MeetupFormat
    locationOrLink: string
    dateLabel: string
    hour: string
  }) => void
  onToggleAttendMeetup: (meetupId: string) => void
}

const card = 'rounded-2xl border border-line bg-white shadow-[0_2px_8px_#142d4e06]'
const field = 'min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy placeholder:text-muted'
const btnPrimary = 'inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 py-2 text-sm font-extrabold text-white hover:bg-navy'
const btnOutline = 'inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-3.5 py-2 text-sm font-extrabold text-brand hover:bg-blue-50'

export function AlumniGroupsPanel({
  groups,
  meetups,
  currentUserId,
  defaultOwnerName,
  defaultDepartment,
  defaultCity = 'İstanbul',
  defaultGradYear,
  defaultClassYear = '4. Sınıf',
  canCreateGroup,
  onCreateGroup,
  onToggleJoinGroup,
  onCreateMeetup,
  onToggleAttendMeetup,
}: Props) {
  const [kindFilter, setKindFilter] = useState<'' | GroupKind>('')
  const [formatFilter, setFormatFilter] = useState<'' | MeetupFormat>('')
  const [query, setQuery] = useState('')
  const [groupFormOpen, setGroupFormOpen] = useState(false)
  const [meetupGroupId, setMeetupGroupId] = useState<string | null>(null)

  const [groupName, setGroupName] = useState('')
  const [groupKind, setGroupKind] = useState<GroupKind>('Mezuniyet Yılı')
  const [tagValue, setTagValue] = useState(defaultGradYear ? String(defaultGradYear) : '2020')
  const [city, setCity] = useState(defaultCity)
  const [description, setDescription] = useState('')
  const [groupError, setGroupError] = useState('')

  const [meetupTitle, setMeetupTitle] = useState('')
  const [meetupFormat, setMeetupFormat] = useState<MeetupFormat>('Çevrim İçi')
  const [locationOrLink, setLocationOrLink] = useState('')
  const [dateLabel, setDateLabel] = useState('28 Ocak 2027')
  const [hour, setHour] = useState('19:30')
  const [meetupError, setMeetupError] = useState('')

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR')
    return groups.filter((g) => {
      const matchKind = !kindFilter || g.kind === kindFilter
      const matchQ =
        !q ||
        `${g.name} ${g.tagValue} ${g.city} ${g.description} ${g.ownerName}`
          .toLocaleLowerCase('tr-TR')
          .includes(q)
      return matchKind && matchQ
    })
  }, [groups, kindFilter, query])

  const filteredMeetups = useMemo(() => {
    return meetups.filter((m) => !formatFilter || m.format === formatFilter)
  }, [meetups, formatFilter])

  const handleKindSelect = (nextKind: GroupKind) => {
    setGroupKind(nextKind)
    if (nextKind === 'Mezuniyet Yılı') setTagValue(defaultGradYear ? String(defaultGradYear) : '2020')
    else if (nextKind === 'Bölüm') setTagValue(defaultDepartment || 'Bilgisayar Mühendisliği')
    else setTagValue(defaultClassYear || '4. Sınıf')
  }

  const handleGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setGroupError('')
    if (groupName.trim().length < 4 || tagValue.trim().length < 2 || description.trim().length < 12) {
      setGroupError('Grup adı en az 4, etiket en az 2 ve açıklama en az 12 karakter olmalı.')
      return
    }
    onCreateGroup({
      name: groupName.trim(),
      kind: groupKind,
      tagValue: tagValue.trim(),
      city: city.trim() || 'İstanbul',
      description: description.trim(),
    })
    setGroupName('')
    setDescription('')
    setGroupFormOpen(false)
  }

  const handleMeetupSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!meetupGroupId) return
    setMeetupError('')
    if (meetupTitle.trim().length < 4 || locationOrLink.trim().length < 4) {
      setMeetupError('Buluşma başlığı ve konum/bağlantı bilgisi en az 4 karakter olmalı.')
      return
    }
    onCreateMeetup({
      groupId: meetupGroupId,
      title: meetupTitle.trim(),
      format: meetupFormat,
      locationOrLink: locationOrLink.trim(),
      dateLabel: dateLabel.trim() || 'Yakında',
      hour: hour.trim() || '19:00',
    })
    setMeetupTitle('')
    setLocationOrLink('')
    setMeetupGroupId(null)
  }

  return (
    <section className="grid gap-5" aria-label="Mezun Buluşmaları ve Sınıf Grupları">
      <div className={`${card} flex flex-wrap items-center justify-between gap-4 p-5`}>
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-navy">Mezun Buluşmaları ve Sınıf Grupları</h2>
          <p className="mt-1 text-sm text-muted">
            Mezuniyet yılı, bölüm veya sınıfa göre gruplara katıl; çevrim içi ve fiziksel buluşmalar düzenle.
          </p>
        </div>
        {canCreateGroup && (
          <button
            type="button"
            className={btnPrimary}
            onClick={() => setGroupFormOpen((prev) => !prev)}
          >
            {groupFormOpen ? 'Formu Kapat' : 'Yeni Grup Oluştur'}
          </button>
        )}
      </div>

      {canCreateGroup && groupFormOpen && (
        <form onSubmit={handleGroupSubmit} className={`${card} grid gap-4 p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-navy">Yeni Sınıf / Mezun Grubu</h3>
            <span className="text-xs font-bold text-muted">Organizatör: {defaultOwnerName}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="grid gap-1 text-xs font-extrabold text-navy lg:col-span-2">
              Grup Adı
              <input className={field} value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="Örn. 2021 YBS Mezunları" />
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Grup Türü
              <select className={field} value={groupKind} onChange={(e) => handleKindSelect(e.target.value as GroupKind)}>
                {GROUP_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Yıl / Bölüm / Sınıf Etiketi
              <input className={field} value={tagValue} onChange={(e) => setTagValue(e.target.value)} placeholder="Örn. 2021 veya 4. Sınıf" />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Şehir / Odak
              <input className={field} value={city} onChange={(e) => setCity(e.target.value)} />
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy sm:col-span-2">
              Açıklama
              <input className={field} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Grubun amacı ve buluşma sıklığı" />
            </label>
          </div>
          {groupError && (
            <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
              {groupError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" className={btnOutline} onClick={() => setGroupFormOpen(false)}>Vazgeç</button>
            <button type="submit" className={btnPrimary}>Grubu Kaydet</button>
          </div>
        </form>
      )}

      {meetupGroupId && (
        <form onSubmit={handleMeetupSubmit} className={`${card} grid gap-4 border-brand/40 p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-navy">
              Buluşma Planla · {groups.find((g) => g.id === meetupGroupId)?.name ?? 'Grup'}
            </h3>
            <button type="button" className="text-xs font-extrabold text-muted hover:underline" onClick={() => setMeetupGroupId(null)}>
              Kapat
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="grid gap-1 text-xs font-extrabold text-navy lg:col-span-2">
              Buluşma Başlığı
              <input className={field} value={meetupTitle} onChange={(e) => setMeetupTitle(e.target.value)} placeholder="Örn. Marmara Mezun Kahvesi" />
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Format
              <select className={field} value={meetupFormat} onChange={(e) => setMeetupFormat(e.target.value as MeetupFormat)}>
                <option value="Çevrim İçi">Çevrim İçi</option>
                <option value="Fiziksel">Fiziksel</option>
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="grid gap-1 text-xs font-extrabold text-navy">
                Tarih
                <input className={field} value={dateLabel} onChange={(e) => setDateLabel(e.target.value)} />
              </label>
              <label className="grid gap-1 text-xs font-extrabold text-navy">
                Saat
                <input className={field} value={hour} onChange={(e) => setHour(e.target.value)} />
              </label>
            </div>
          </div>
          <label className="grid gap-1 text-xs font-extrabold text-navy">
            {meetupFormat === 'Çevrim İçi' ? 'Toplantı Bağlantısı' : 'Fiziksel Konum / Mekan'}
            <input
              className={field}
              value={locationOrLink}
              onChange={(e) => setLocationOrLink(e.target.value)}
              placeholder={meetupFormat === 'Çevrim İçi' ? 'https://meet...' : 'Örn. Kampüs Kütüphane Fuayesi'}
            />
          </label>
          {meetupError && (
            <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
              {meetupError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" className={btnOutline} onClick={() => setMeetupGroupId(null)}>Vazgeç</button>
            <button type="submit" className={btnPrimary}>Buluşmayı Yayınla</button>
          </div>
        </form>
      )}

      <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setKindFilter('')}
            className={`min-h-10 rounded-xl px-3 text-xs font-extrabold ${kindFilter === '' ? 'bg-[#e8f1fc] text-brand' : 'text-muted hover:bg-canvas'}`}
          >
            Tüm Gruplar ({groups.length})
          </button>
          {GROUP_KINDS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKindFilter(k)}
              className={`min-h-10 rounded-xl px-3 text-xs font-extrabold ${kindFilter === k ? 'bg-[#e8f1fc] text-brand' : 'text-muted hover:bg-canvas'}`}
            >
              {k}
            </button>
          ))}
        </div>
        <input
          className={`${field} sm:w-64`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Grup, yıl, bölüm veya şehir ara..."
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredGroups.map((group) => {
          const isMember = group.memberIds.includes(currentUserId)
          const groupMeetups = meetups.filter((m) => m.groupId === group.id)
          return (
            <article key={group.id} className={`${card} flex flex-col p-5`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                <span className="rounded-full bg-[#eaf2fc] px-2.5 py-1 text-brand">{group.kind}</span>
                <span className="text-muted">{group.tagValue} · {group.city}</span>
              </div>
              <h3 className="mt-3 text-base font-extrabold text-navy">{group.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{group.description}</p>
              <p className="mt-3 text-xs font-bold text-muted">
                {group.memberIds.length} üye · {groupMeetups.length} buluşma · Kurucu: {group.ownerName}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  className={isMember ? btnOutline : btnPrimary}
                  onClick={() => onToggleJoinGroup(group.id)}
                >
                  {isMember ? 'Gruptan Ayrıl' : 'Gruba Katıl'}
                </button>
                {canCreateGroup && (
                  <button
                    type="button"
                    className={btnOutline}
                    onClick={() => {
                      setMeetupGroupId(group.id)
                      setMeetupError('')
                    }}
                  >
                    Buluşma Düzenle
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>

      <div className={`${card} p-5`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-navy">Planlanan Grup Buluşmaları</h3>
            <p className="text-xs font-semibold text-muted">Çevrim içi oturumlara ve fiziksel buluşmalara katılım durumunu güncelle.</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['', 'Çevrim İçi', 'Fiziksel'] as const).map((fmt) => (
              <button
                key={fmt || 'all'}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`min-h-10 rounded-xl px-3 text-xs font-extrabold ${formatFilter === fmt ? 'bg-[#e8f1fc] text-brand' : 'text-muted hover:bg-canvas'}`}
              >
                {fmt || 'Tümü'}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-line">
          {filteredMeetups.map((m) => {
            const grp = groups.find((g) => g.id === m.groupId)
            const attending = m.attendeeIds.includes(currentUserId)
            return (
              <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${m.format === 'Fiziksel' ? 'bg-emerald-50 text-emerald-800' : 'bg-violet-50 text-violet-800'}`}>
                      {m.format}
                    </span>
                    <strong className="text-sm font-extrabold text-navy">{m.title}</strong>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-muted">
                    {grp ? `${grp.name} · ` : ''}{m.dateLabel} · {m.hour} · {m.locationOrLink}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-extrabold text-muted">{m.attendeeIds.length} katılımcı</span>
                  <button
                    type="button"
                    className={attending ? btnOutline : btnPrimary}
                    onClick={() => onToggleAttendMeetup(m.id)}
                  >
                    {attending ? 'Katılımı Çek' : 'Katılacağım'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}