import {
  addYears,
  currentAge,
  daysBetween,
  isLeapYear,
  minDate,
} from './dates'
import type { LifeWindow, SpendYear } from './types'

type YearBucket = {
  year: number
  age: number
  days: number
  fraction: number
}

export function yearBuckets(today: Date, end: Date, birth: Date): YearBucket[] {
  const buckets: YearBucket[] = []
  let cursor = today

  while (daysBetween(cursor, end) > 0) {
    const year = cursor.getFullYear()
    const nextYear = new Date(year + 1, 0, 1)
    const bucketEnd = minDate(end, nextYear)
    const days = daysBetween(cursor, bucketEnd)
    if (days <= 0) break

    buckets.push({
      year,
      age: currentAge(birth, cursor),
      days,
      fraction: days / (isLeapYear(year) ? 366 : 365),
    })
    cursor = bucketEnd
  }

  return buckets
}

export function lifeStageEndAges(
  windows: LifeWindow[],
  birth: Date,
  today: Date,
  deathDate: Date,
): number[] {
  const ageNow = currentAge(birth, today)
  const ageAtDeath = currentAge(birth, deathDate)
  const ends = [
    ...new Set(
      windows
        .map((window) => window.endAge)
        .filter((age) => age > ageNow && addYears(birth, age) < deathDate),
    ),
  ].sort((a, b) => a - b)

  if (ends[ends.length - 1] !== ageAtDeath) {
    ends.push(Math.max(ageAtDeath, ageNow + 1))
  }

  return ends
}

function stageIndexForAge(age: number, stageEnds: number[]): number {
  const index = stageEnds.findIndex((endAge) => age < endAge)
  return index === -1 ? stageEnds.length - 1 : index
}

function simulateEndingBalance(
  buckets: YearBucket[],
  stageEnds: number[],
  savings: number,
  annualReturn: number,
  stageDrop: number,
  firstStagePace: number,
): { ending: number; years: SpendYear[] } {
  let balance = savings
  const years: SpendYear[] = []

  for (const bucket of buckets) {
    const stageIndex = stageIndexForAge(bucket.age, stageEnds)
    const annualSpend = firstStagePace * (1 - stageDrop) ** stageIndex
    const spend = annualSpend * bucket.fraction
    balance -= spend
    balance *= (1 + annualReturn) ** bucket.fraction
    years.push({
      ...bucket,
      annualSpend,
      spend,
      stageIndex,
      stageEndAge: stageEnds[stageIndex],
      balanceAfter: balance,
    })
  }

  return { ending: balance, years }
}

export function buildSpendPlan(
  today: Date,
  end: Date,
  birth: Date,
  savings: number,
  annualReturn: number,
  stageDrop: number,
  windows: LifeWindow[],
): SpendYear[] {
  if (!(savings > 0)) return []

  const buckets = yearBuckets(today, end, birth)
  if (buckets.length === 0) return []

  const stageEnds = lifeStageEndAges(windows, birth, today, end)
  const growth = Math.min(0.15, Math.max(-0.2, annualReturn))
  const drop = Math.min(0.5, Math.max(0, stageDrop))

  let low = 0
  let high = Math.max(savings, 1)
  for (let i = 0; i < 24; i += 1) {
    const trial = simulateEndingBalance(
      buckets,
      stageEnds,
      savings,
      growth,
      drop,
      high,
    )
    if (trial.ending < 0) break
    high *= 2
  }

  for (let i = 0; i < 48; i += 1) {
    const mid = (low + high) / 2
    const trial = simulateEndingBalance(
      buckets,
      stageEnds,
      savings,
      growth,
      drop,
      mid,
    )
    if (trial.ending > 0) low = mid
    else high = mid
  }

  return simulateEndingBalance(
    buckets,
    stageEnds,
    savings,
    growth,
    drop,
    (low + high) / 2,
  ).years
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}
