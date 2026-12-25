import {
  DEFAULT_ANNUAL_RETURN,
  DEFAULT_STAGE_DROP,
  defaultState,
  STORAGE_KEY,
} from './defaults'
import type { AppState, LifeWindow, Profile } from './types'

function isProfile(value: unknown): value is Profile {
  if (!value || typeof value !== 'object') return false
  const profile = value as Profile
  return (
    typeof profile.birthDate === 'string' &&
    typeof profile.expectedDeathAge === 'number' &&
    (profile.deathYear === null || typeof profile.deathYear === 'number')
  )
}

function normalizeProfile(profile: Profile & { annualDecline?: number }): Profile {
  return {
    birthDate: profile.birthDate,
    expectedDeathAge: profile.expectedDeathAge,
    deathYear: profile.deathYear,
    savings:
      typeof profile.savings === 'number' && Number.isFinite(profile.savings)
        ? profile.savings
        : null,
    annualReturn:
      typeof profile.annualReturn === 'number' && Number.isFinite(profile.annualReturn)
        ? profile.annualReturn
        : DEFAULT_ANNUAL_RETURN,
    stageDrop:
      typeof profile.stageDrop === 'number' && Number.isFinite(profile.stageDrop)
        ? profile.stageDrop
        : DEFAULT_STAGE_DROP,
  }
}

function isWindow(value: unknown): value is LifeWindow {
  if (!value || typeof value !== 'object') return false
  const window = value as LifeWindow
  return (
    typeof window.id === 'string' &&
    typeof window.label === 'string' &&
    typeof window.endAge === 'number'
  )
}

export function loadState(): AppState {
  const fallback = defaultState()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<AppState>
    return {
      profile: isProfile(parsed.profile) ? normalizeProfile(parsed.profile) : null,
      windows: Array.isArray(parsed.windows)
        ? parsed.windows.filter(isWindow)
        : fallback.windows,
    }
  } catch {
    return fallback
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
