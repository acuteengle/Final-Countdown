import type { RemainingStats } from '../types'

type StatCardsProps = {
  stats: RemainingStats
}

const CARDS: { key: keyof RemainingStats; label: string; note: string }[] = [
  { key: 'years', label: 'Years', note: 'Full years still ahead' },
  { key: 'weeks', label: 'Weeks', note: 'Seven-day stretches left' },
  { key: 'days', label: 'Days', note: 'Mornings you wake up' },
]

export function StatCards({ stats }: StatCardsProps) {
  return (
    <section>
      <div className="section-head">
        <div>
          <p className="eyebrow">Remaining time</p>
          <h2>Years, weeks, and days</h2>
        </div>
      </div>
      <div className="stat-grid remaining-stats">
        {CARDS.map((card) => (
          <article key={card.key} className="stat-card">
            <p className="stat-label">{card.label}</p>
            <p className="stat-value">{stats[card.key].toLocaleString()}</p>
            <p className="stat-note">{card.note}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
