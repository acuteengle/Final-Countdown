import {
  currentAge,
  formatLongDate,
  parseISODate,
  remainingStats,
  userEndDate,
} from '../dates'
import type { AppState } from '../types'
import { LifeGrid } from './LifeGrid'
import { SpendPlan } from './SpendPlan'
import { StatCards } from './StatCards'

type HomeProps = {
  state: AppState
  today: Date
  onOpenSettings: () => void
  onSaveMoney: (savings: number, annualReturn: number, stageDrop: number) => void
}

export function Home({ state, today, onOpenSettings, onSaveMoney }: HomeProps) {
  const profile = state.profile
  if (!profile) return null

  const birth = parseISODate(profile.birthDate)
  const deathDate = userEndDate(profile)
  const stats = remainingStats(today, deathDate)
  const age = currentAge(birth, today)
  const endAge = currentAge(birth, deathDate)

  return (
    <div className="home-shell">
      <aside className="life-sidebar">
        <LifeGrid
          profile={profile}
          windows={state.windows}
          today={today}
          deathDate={deathDate}
        />
      </aside>

      <div className="home-main">
        <header className="topbar">
          <div>
            <p className="eyebrow">Countdown</p>
            <h1>Use the time that is still yours</h1>
            <p className="lede">
              You are {age}. This timeline assumes life through {formatLongDate(deathDate)},
              at age {endAge}.
            </p>
          </div>
          <button type="button" onClick={onOpenSettings}>
            Edit timeline
          </button>
        </header>

        <StatCards stats={stats} />
        <SpendPlan
          key={`${profile.savings ?? 'none'}-${profile.annualReturn}-${profile.stageDrop}-${state.windows.map((window) => window.endAge).join(',')}`}
          profile={profile}
          windows={state.windows}
          today={today}
          birth={birth}
          deathDate={deathDate}
          onSaveMoney={onSaveMoney}
        />
      </div>
    </div>
  )
}
