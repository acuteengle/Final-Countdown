export type Profile = {
  birthDate: string
  expectedDeathAge: number
  deathYear: number | null
  savings: number | null
  annualReturn: number
  stageDrop: number
}

export type LifeWindow = {
  id: string
  label: string
  endAge: number
}

export type AppState = {
  profile: Profile | null
  windows: LifeWindow[]
}

export type RemainingStats = {
  days: number
  weeks: number
  years: number
}

export type SpendYear = {
  year: number
  age: number
  days: number
  fraction: number
  annualSpend: number
  spend: number
  stageIndex: number
  stageEndAge: number
  balanceAfter: number
}
