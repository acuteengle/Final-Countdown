import { useState, type FormEvent } from 'react'
import { DEFAULT_ANNUAL_RETURN, DEFAULT_DEATH_AGE, DEFAULT_STAGE_DROP } from '../defaults'
import { currentAge, parseISODate, startOfToday, toISODate } from '../dates'
import type { AppState, Profile } from '../types'

type SettingsPanelProps = {
  state: AppState
  open: boolean
  onClose: () => void
  onSave: (next: AppState) => void
}

export function SettingsPanel({ state, open, onClose, onSave }: SettingsPanelProps) {
  const today = startOfToday()
  const profile = state.profile
  const [birthDate, setBirthDate] = useState(profile?.birthDate ?? '')
  const [expectedDeathAge, setExpectedDeathAge] = useState(
    String(profile?.expectedDeathAge ?? DEFAULT_DEATH_AGE),
  )
  const [deathYear, setDeathYear] = useState(
    profile?.deathYear != null ? String(profile.deathYear) : '',
  )
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!birthDate) {
      setError('Birth date is required.')
      return
    }

    const birth = parseISODate(birthDate)
    if (birth > today) {
      setError('Birth date needs to be today or earlier.')
      return
    }

    const age = Number(expectedDeathAge)
    if (!Number.isFinite(age) || age <= currentAge(birth, today) || age > 120) {
      setError('Expected death age should be older than your current age.')
      return
    }

    let year: number | null = null
    if (deathYear.trim()) {
      year = Number(deathYear)
      if (!Number.isInteger(year) || year < today.getFullYear()) {
        setError('Death year should be this year or later.')
        return
      }
    }

    const nextProfile: Profile = {
      birthDate,
      expectedDeathAge: age,
      deathYear: year,
      savings: profile?.savings ?? null,
      annualReturn: profile?.annualReturn ?? DEFAULT_ANNUAL_RETURN,
      stageDrop: profile?.stageDrop ?? DEFAULT_STAGE_DROP,
    }

    onSave({
      profile: nextProfile,
      windows: state.windows,
    })
  }

  return (
    <div
      className={`settings-backdrop${open ? ' is-open' : ''}`}
      role="presentation"
      onClick={onClose}
    >
      <aside
        className="settings-panel"
        role="dialog"
        aria-labelledby="settings-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="section-head">
          <div>
            <p className="eyebrow">Settings</p>
            <h2 id="settings-title">Edit your timeline</h2>
          </div>
          <button type="button" className="ghost" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="settings-form" onSubmit={handleSubmit}>
          <label>
            Birth date
            <input
              type="date"
              value={birthDate}
              max={toISODate(today)}
              onChange={(event) => setBirthDate(event.target.value)}
              required
            />
          </label>
          <label>
            Expected death age
            <input
              type="number"
              min={1}
              max={120}
              value={expectedDeathAge}
              onChange={(event) => setExpectedDeathAge(event.target.value)}
            />
          </label>
          <label>
            Death year <span className="optional">optional</span>
            <input
              type="number"
              min={today.getFullYear()}
              value={deathYear}
              onChange={(event) => setDeathYear(event.target.value)}
            />
          </label>
          {error ? <p className="error">{error}</p> : null}

          <button type="submit">Save changes</button>
        </form>
      </aside>
    </div>
  )
}
