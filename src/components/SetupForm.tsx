import { useState, type FormEvent } from 'react'
import { DEFAULT_ANNUAL_RETURN, DEFAULT_DEATH_AGE, DEFAULT_STAGE_DROP } from '../defaults'
import { currentAge, parseISODate, startOfToday, toISODate } from '../dates'
import type { Profile } from '../types'

type SetupFormProps = {
  onComplete: (profile: Profile) => void
}

export function SetupForm({ onComplete }: SetupFormProps) {
  const today = startOfToday()
  const [birthDate, setBirthDate] = useState('')
  const [expectedDeathAge, setExpectedDeathAge] = useState(String(DEFAULT_DEATH_AGE))
  const [deathYear, setDeathYear] = useState('')
  const [savings, setSavings] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!birthDate) {
      setError('Enter your birth date to begin.')
      return
    }

    const birth = parseISODate(birthDate)
    if (birth > today) {
      setError('Birth date needs to be today or earlier.')
      return
    }

    const age = Number(expectedDeathAge)
    if (!Number.isFinite(age) || age < 1 || age > 120) {
      setError('Expected death age should be between 1 and 120.')
      return
    }

    const current = currentAge(birth, today)
    if (age <= current) {
      setError('Expected death age should be older than your current age.')
      return
    }

    let year: number | null = null
    if (deathYear.trim()) {
      year = Number(deathYear)
      if (!Number.isInteger(year) || year < today.getFullYear() || year > today.getFullYear() + 120) {
        setError('Death year should be this year or later.')
        return
      }
    }

    let money: number | null = null
    if (savings.trim()) {
      money = Number(savings.replace(/,/g, ''))
      if (!Number.isFinite(money) || money <= 0) {
        setError('Money on hand should be a number greater than zero.')
        return
      }
    }

    onComplete({
      birthDate,
      expectedDeathAge: age,
      deathYear: year,
      savings: money,
      annualReturn: DEFAULT_ANNUAL_RETURN,
      stageDrop: DEFAULT_STAGE_DROP,
    })
  }

  return (
    <main className="setup">
      <p className="eyebrow">A Die With Zero reminder</p>
      <h1>How much time is left to use well?</h1>
      <p className="lede">
        Enter a birth date and an expected lifespan. The app turns the time ahead into
        years, weeks, days, and the windows when certain experiences are still possible.
      </p>

      <form className="panel setup-form" onSubmit={handleSubmit}>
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
          <span className="hint">Defaults to {DEFAULT_DEATH_AGE}. Change it anytime.</span>
        </label>

        <label>
          Death year <span className="optional">optional</span>
          <input
            type="number"
            min={today.getFullYear()}
            placeholder="If you would rather name a year"
            value={deathYear}
            onChange={(event) => setDeathYear(event.target.value)}
          />
          <span className="hint">
            If you enter both, the earlier end date is used.
          </span>
        </label>

        <label>
          Money you have now <span className="optional">optional</span>
          <input
            type="text"
            inputMode="decimal"
            placeholder="Used to plan a spend-down to zero"
            value={savings}
            onChange={(event) => setSavings(event.target.value)}
          />
        </label>

        {error ? <p className="error">{error}</p> : null}

        <button type="submit">Show my remaining time</button>
      </form>
    </main>
  )
}
