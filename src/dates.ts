import type { Profile, RemainingStats } from './types'

const MS_PER_DAY = 86_400_000
const DAYS_PER_YEAR = 365.2425

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function startOfToday(now = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

export function addYears(date: Date, years: number): Date {
  const year = date.getFullYear() + years
  const month = date.getMonth()
  const lastDay = new Date(year, month + 1, 0).getDate()
  return new Date(year, month, Math.min(date.getDate(), lastDay))
}

export function daysBetween(from: Date, to: Date): number {
  const start = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())
  const end = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate())
  return Math.round((end - start) / MS_PER_DAY)
}

export function minDate(a: Date, b: Date): Date {
  return daysBetween(a, b) < 0 ? b : a
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

export function occurrenceInYear(year: number, month: number, day: number): Date {
  if (month === 2 && day === 29 && !isLeapYear(year)) {
    return new Date(year, 1, 28)
  }
  const lastDay = new Date(year, month, 0).getDate()
  return new Date(year, month - 1, Math.min(day, lastDay))
}

export function userEndDate(profile: Profile): Date {
  const birth = parseISODate(profile.birthDate)
  const byAge = addYears(birth, profile.expectedDeathAge)
  if (profile.deathYear == null) return byAge
  return minDate(byAge, new Date(profile.deathYear, 11, 31))
}

export function remainingDays(today: Date, end: Date): number {
  return Math.max(0, daysBetween(today, end))
}

export function remainingStats(today: Date, end: Date): RemainingStats {
  const days = remainingDays(today, end)
  return {
    days,
    weeks: Math.floor(days / 7),
    years: Math.floor(days / DAYS_PER_YEAR),
  }
}

export function currentAge(birthDate: Date, today: Date): number {
  let age = today.getFullYear() - birthDate.getFullYear()
  const birthdayThisYear = occurrenceInYear(
    today.getFullYear(),
    birthDate.getMonth() + 1,
    birthDate.getDate(),
  )
  if (daysBetween(today, birthdayThisYear) > 0) age -= 1
  return Math.max(0, age)
}

export function lifeWeekCount(birthDate: Date, end: Date): number {
  return Math.max(1, Math.ceil(remainingDays(birthDate, end) / 7))
}

export function currentWeekIndex(birthDate: Date, today: Date): number {
  return Math.max(0, Math.floor(daysBetween(birthDate, today) / 7))
}

export function weekStartDate(birthDate: Date, weekIndex: number): Date {
  return addDays(birthDate, weekIndex * 7)
}

export function formatLongDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}
