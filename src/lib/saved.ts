export type SavedKind = 'job' | 'event' | 'alumni'

export interface SavedItem {
  id: string
  kind: SavedKind
  title: string
  subtitle?: string
  meta?: string
  savedAt: string
}

const KEY = 'kk_saved'

export function loadSaved(): SavedItem[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

export function saveList(items: SavedItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items.slice(0, 200)))
  } catch {}
}

export function isItemSaved(items: SavedItem[], kind: SavedKind, id: string): boolean {
  return items.some((x) => x.kind === kind && x.id === id)
}

export function toggleSavedItem(
  items: SavedItem[],
  item: Omit<SavedItem, 'savedAt'>
): { items: SavedItem[]; saved: boolean } {
  const exists = items.some((x) => x.kind === item.kind && x.id === item.id)
  const next = exists
    ? items.filter((x) => !(x.kind === item.kind && x.id === item.id))
    : [{ ...item, savedAt: new Date().toLocaleDateString('tr-TR') }, ...items]
  saveList(next)
  return { items: next, saved: !exists }
}
