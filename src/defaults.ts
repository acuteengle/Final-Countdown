import type { AppState, LifeWindow } from './types'

export const STORAGE_KEY = 'countdown-app-v1'
export const DEFAULT_DEATH_AGE = 85
export const DEFAULT_ANNUAL_RETURN = 0.05
export const DEFAULT_STAGE_DROP = 0.15

export const DEFAULT_WINDOWS: LifeWindow[] = [
  {
    id: 'backpacking',
    label: 'Backpacking and hostel-style travel',
    endAge: 35,
  },
  {
    id: 'hiking',
    label: 'Difficult hiking and strenuous outdoor trips',
    endAge: 50,
  },
  {
    id: 'adventure',
    label: 'High-energy adventure travel',
    endAge: 70,
  },
  {
    id: 'travel',
    label: 'Independent travel',
    endAge: 80,
  },
]

export const WINDOW_COLORS = ['#c45c26', '#2f6f4e', '#2b5f8a', '#8a4b2b', '#6b4c7a', '#3d6b6b']

export function defaultState(): AppState {
  return {
    profile: null,
    windows: DEFAULT_WINDOWS.map((window) => ({ ...window })),
  }
}
