const KEY = 'tinyhoop'

export type AppData = {
  made: number
  attempts: number
  bestStreak: number
}

const defaultData = (): AppData => ({
  made: 0,
  attempts: 0,
  bestStreak: 0,
})

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultData()
    const parsed = JSON.parse(raw) as Partial<AppData>
    return {
      made: parsed.made ?? 0,
      attempts: parsed.attempts ?? 0,
      bestStreak: parsed.bestStreak ?? 0,
    }
  } catch {
    return defaultData()
  }
}

function save(data: AppData) {
  localStorage.setItem(KEY, JSON.stringify(data))
}

export function recordShot(data: AppData, scored: boolean, streak: number): AppData {
  const next: AppData = {
    attempts: data.attempts + 1,
    made: scored ? data.made + 1 : data.made,
    bestStreak: Math.max(data.bestStreak, scored ? streak : data.bestStreak),
  }
  save(next)
  return next
}

export function resetStats() {
  save(defaultData())
}

export function pct(made: number, attempts: number): number | null {
  if (attempts === 0) return null
  return Math.round((made / attempts) * 100)
}
