export type GroupKind = 'Mezuniyet Yılı' | 'Bölüm' | 'Sınıf / Dönem'
export type MeetupFormat = 'Çevrim İçi' | 'Fiziksel'

export type AlumniMeetup = {
  id: string
  groupId: string
  title: string
  format: MeetupFormat
  locationOrLink: string
  dateLabel: string
  hour: string
  organizerName: string
  attendeeIds: string[]
}

export type AlumniGroup = {
  id: string
  name: string
  kind: GroupKind
  tagValue: string
  city: string
  description: string
  ownerId: string
  ownerName: string
  memberIds: string[]
  createdAt: string
}

const GROUPS_KEY = 'kampuskopru-alumni-groups-v1'
const MEETUPS_KEY = 'kampuskopru-alumni-meetups-v1'

export const DEFAULT_ALUMNI_GROUPS: AlumniGroup[] = [
  {
    id: 'grp-2018-ybs',
    name: '2018 Mezunları · Mühendislik & YBS',
    kind: 'Mezuniyet Yılı',
    tagValue: '2018',
    city: 'İstanbul',
    description: '2018 dönemi mezunlarının kariyer geçişleri, sektörel deneyimler ve yıllık buluşma planları.',
    ownerId: 'elif',
    ownerName: 'Elif Kaya',
    memberIds: ['elif', 'demo-ogrenci'],
    createdAt: '2026-11-10',
  },
  {
    id: 'grp-bilgisayar',
    name: 'Bilgisayar Mühendisliği Mezun & Öğrenci Grubu',
    kind: 'Bölüm',
    tagValue: 'Bilgisayar Mühendisliği',
    city: 'Kocaeli',
    description: 'Dağıtık sistemler, staj dönüşümleri ve teknik mülakat pratikleri için bölüm grubu.',
    ownerId: 'mert',
    ownerName: 'Mert Yılmaz',
    memberIds: ['mert', 'can'],
    createdAt: '2026-11-28',
  },
  {
    id: 'grp-4-sinif-marmara',
    name: '4. Sınıf & Yeni Mezun Marmara Hazırlık',
    kind: 'Sınıf / Dönem',
    tagValue: '4. Sınıf',
    city: 'Bursa',
    description: 'Bitirme projesi, ilk iş başvuruları ve fiziksel kampüs/şehir buluşmaları için dönem grubu.',
    ownerId: 'zeynep',
    ownerName: 'Zeynep Demir',
    memberIds: ['zeynep'],
    createdAt: '2026-12-08',
  },
]

export const DEFAULT_ALUMNI_MEETUPS: AlumniMeetup[] = [
  {
    id: 'mt-1',
    groupId: 'grp-2018-ybs',
    title: 'Kadıköy Akşam Kahvesi & Kariyer Sohbeti',
    format: 'Fiziksel',
    locationOrLink: 'Moda Sahil Kafe, Kadıköy / İstanbul',
    dateLabel: '14 Ocak 2027',
    hour: '19:00',
    organizerName: 'Elif Kaya',
    attendeeIds: ['elif'],
  },
  {
    id: 'mt-2',
    groupId: 'grp-bilgisayar',
    title: 'Çevrim İçi Kod İnceleme & Mülakat Atölyesi',
    format: 'Çevrim İçi',
    locationOrLink: 'https://meet.kampuskopru.edu.tr/cs-bulusma',
    dateLabel: '21 Ocak 2027',
    hour: '20:30',
    organizerName: 'Mert Yılmaz',
    attendeeIds: ['mert'],
  },
]

export function loadAlumniGroups(): AlumniGroup[] {
  try {
    const raw = localStorage.getItem(GROUPS_KEY)
    if (!raw) return DEFAULT_ALUMNI_GROUPS
    const parsed = JSON.parse(raw) as AlumniGroup[]
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ALUMNI_GROUPS
  } catch {
    return DEFAULT_ALUMNI_GROUPS
  }
}

export function saveAlumniGroups(groups: AlumniGroup[]): void {
  try {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(groups))
  } catch {
    // storage unavailable
  }
}

export function loadAlumniMeetups(): AlumniMeetup[] {
  try {
    const raw = localStorage.getItem(MEETUPS_KEY)
    if (!raw) return DEFAULT_ALUMNI_MEETUPS
    const parsed = JSON.parse(raw) as AlumniMeetup[]
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ALUMNI_MEETUPS
  } catch {
    return DEFAULT_ALUMNI_MEETUPS
  }
}

export function saveAlumniMeetups(meetups: AlumniMeetup[]): void {
  try {
    localStorage.setItem(MEETUPS_KEY, JSON.stringify(meetups))
  } catch {
    // storage unavailable
  }
}