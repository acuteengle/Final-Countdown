import { WINDOW_COLORS } from '../defaults'
import {
  addDays,
  addYears,
  currentAge,
  currentWeekIndex,
  daysBetween,
  lifeWeekCount,
  minDate,
  parseISODate,
  weekStartDate,
} from '../dates'
import type { LifeWindow, Profile } from '../types'

type LifeGridProps = {
  profile: Profile
  windows: LifeWindow[]
  today: Date
  deathDate: Date
}

function lastIncludedDay(start: Date, end: Date): Date {
  return addDays(end, daysBetween(start, end) > 0 ? -1 : 0)
}

function yearRange(start: Date, end: Date): string {
  const startYear = start.getFullYear()
  const endYear = lastIncludedDay(start, end).getFullYear()
  return startYear === endYear ? String(startYear) : `${startYear}–${endYear}`
}

function ageRange(birth: Date, start: Date, end: Date): string {
  const startAge = currentAge(birth, start)
  const endAge = currentAge(birth, end)
  if (startAge === endAge) return `age ${startAge}`
  return `ages ${startAge}–${endAge}`
}

function legendRange(birth: Date, start: Date, end: Date): string {
  return `${yearRange(start, end)} · ${ageRange(birth, start, end)}`
}

export function LifeGrid({ profile, windows, today, deathDate }: LifeGridProps) {
  const birth = parseISODate(profile.birthDate)
  const totalWeeks = lifeWeekCount(birth, deathDate)
  const livedWeeks = currentWeekIndex(birth, today)
  const rows = Math.ceil(totalWeeks / 52)

  const openWindows = windows
    .map((window, index) => ({
      window,
      color: WINDOW_COLORS[index % WINDOW_COLORS.length],
      end: addYears(birth, window.endAge),
    }))
    .filter((item) => daysBetween(today, item.end) > 0)
    .sort((a, b) => daysBetween(b.end, a.end))

  const colorBands = openWindows.map((item, index) => {
    const start = index === 0 ? today : openWindows[index - 1].end
    const end = minDate(item.end, deathDate)
    return {
      ...item,
      years: legendRange(birth, start, end),
    }
  })

  const lastWindowEnd =
    openWindows.length > 0 ? openWindows[openWindows.length - 1].end : today
  const stillAheadYears =
    daysBetween(lastWindowEnd, deathDate) > 0
      ? legendRange(birth, lastWindowEnd, deathDate)
      : null

  return (
    <section className="panel">
      <div className="section-head">
        <div>
          <p className="eyebrow">Life in weeks</p>
          <h2>Each square is one week</h2>
        </div>
        <p className="muted">
          Filled weeks are lived. The outlined square is this week. Colors mark the years
          still inside each open life window.
        </p>
      </div>

      <div
        className="life-grid"
        role="img"
        aria-label="Life in weeks grid"
        style={{ ['--rows' as string]: rows }}
      >
        {Array.from({ length: rows * 52 }, (_, weekIndex) => {
          if (weekIndex >= totalWeeks) {
            return <span key={weekIndex} className="week week-out" />
          }

          const start = weekStartDate(birth, weekIndex)
          const lived = weekIndex < livedWeeks
          const current = weekIndex === livedWeeks
          const remaining = weekIndex > livedWeeks
          const windowHit = remaining
            ? openWindows.find((item) => daysBetween(start, item.end) > 0)
            : undefined

          const classNames = ['week']
          if (lived) classNames.push('week-lived')
          if (current) classNames.push('week-current')
          if (remaining) classNames.push('week-left')
          if (windowHit) classNames.push('week-window')

          return (
            <span
              key={weekIndex}
              className={classNames.join(' ')}
              style={{
                ...(windowHit ? { background: windowHit.color } : {}),
                ['--row' as string]: Math.floor(weekIndex / 52),
              }}
            />
          )
        })}
      </div>

      <ul className="legend">
        <li>
          <span className="swatch week-lived" /> {legendRange(birth, birth, today)} lived
        </li>
        <li>
          <span className="swatch week-current" /> {today.getFullYear()} · age{' '}
          {currentAge(birth, today)} this week
        </li>
        {colorBands.map((item) => (
          <li key={item.window.id}>
            <span className="swatch" style={{ background: item.color }} />
            {item.years}
          </li>
        ))}
        {stillAheadYears ? (
          <li>
            <span className="swatch week-left" /> {stillAheadYears}
          </li>
        ) : null}
      </ul>
    </section>
  )
}
