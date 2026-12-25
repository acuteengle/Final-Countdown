import { useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import { DEFAULT_ANNUAL_RETURN, DEFAULT_STAGE_DROP, WINDOW_COLORS } from '../defaults'
import { formatMoney, buildSpendPlan, lifeStageEndAges } from '../spend'
import type { LifeWindow, Profile, SpendYear } from '../types'

type HelpTipProps = {
  id: string
  label: string
  open: boolean
  onToggle: () => void
  align?: 'start' | 'end'
  children: ReactNode
}

function HelpTip({ id, label, open, onToggle, align = 'start', children }: HelpTipProps) {
  return (
    <div
      className={`help-tip${open ? ' is-open' : ''}${align === 'end' ? ' help-tip-end' : ''}`}
    >
      <button
        type="button"
        className="help-button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
      >
        ?
      </button>
      <p id={id} className="help-popover" role="tooltip">
        {children}
      </p>
    </div>
  )
}

type SpendPlanProps = {
  profile: Profile
  windows: LifeWindow[]
  today: Date
  birth: Date
  deathDate: Date
  onSaveMoney: (savings: number, annualReturn: number, stageDrop: number) => void
}

export function SpendPlan({
  profile,
  windows,
  today,
  birth,
  deathDate,
  onSaveMoney,
}: SpendPlanProps) {
  const [savingsInput, setSavingsInput] = useState(
    profile.savings != null ? String(profile.savings) : '',
  )
  const [returnInput, setReturnInput] = useState(
    String(((profile.annualReturn ?? DEFAULT_ANNUAL_RETURN) * 100).toFixed(1)),
  )
  const [dropInput, setDropInput] = useState(
    String(((profile.stageDrop ?? DEFAULT_STAGE_DROP) * 100).toFixed(1)),
  )
  const [error, setError] = useState('')
  const [helpOpen, setHelpOpen] = useState(false)
  const [returnHelpOpen, setReturnHelpOpen] = useState(false)
  const [dropHelpOpen, setDropHelpOpen] = useState(false)
  const chartShellRef = useRef<HTMLDivElement>(null)
  const [chartTip, setChartTip] = useState<{ year: SpendYear; left: number } | null>(null)

  function showChartTip(event: MouseEvent<SVGRectElement>, year: SpendYear) {
    const shell = chartShellRef.current
    if (!shell) return
    const shellBox = shell.getBoundingClientRect()
    const barBox = event.currentTarget.getBoundingClientRect()
    const left = barBox.left - shellBox.left + barBox.width / 2
    const inset = Math.min(118, shellBox.width / 2)
    setChartTip({
      year,
      left: Math.min(Math.max(left, inset), shellBox.width - inset),
    })
  }

  const plan =
    profile.savings != null && profile.savings > 0
      ? buildSpendPlan(
        today,
        deathDate,
        birth,
        profile.savings,
        profile.annualReturn,
        profile.stageDrop,
        windows,
      )
      : []

  const stageEnds = lifeStageEndAges(windows, birth, today, deathDate)
  const thisYear = plan[0]
  const nextStage = plan.find((year) => year.stageIndex === 1)
  const lastYear = plan[plan.length - 1]
  const maxAnnual = plan.reduce((max, year) => Math.max(max, year.annualSpend), 0)
  const stageLabel = stageEnds
    .slice(0, -1)
    .map((age) => String(age))
    .join(', ')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const savings = Number(savingsInput.replace(/,/g, ''))
    const returnPercent = Number(returnInput)
    const dropPercent = Number(dropInput)
    if (!Number.isFinite(savings) || savings <= 0) {
      setError('Enter the money you have now as a number greater than zero.')
      return
    }
    if (!Number.isFinite(returnPercent) || returnPercent < -20 || returnPercent > 15) {
      setError('Expected annual return should be between -20% and 15%.')
      return
    }
    if (!Number.isFinite(dropPercent) || dropPercent < 0 || dropPercent > 50) {
      setError('Life-stage drop should be between 0% and 50%.')
      return
    }
    setError('')
    onSaveMoney(savings, returnPercent / 100, dropPercent / 100)
  }

  return (
    <section className="panel">
      <div className="section-head">
        <div>
          <p className="eyebrow">Die with zero</p>
          <div className="heading-with-help">
            <h2>Spend it while you can use it</h2>
            <HelpTip
              id="spend-plan-help"
              label="How this spend plan works"
              open={helpOpen}
              onToggle={() => setHelpOpen((open) => !open)}
            >
              The nest egg keeps growing while you withdraw. Spending stays higher in the
              current life stage, then steps down
              {stageLabel ? ` at ages ${stageLabel}` : ' as later stages begin'}.
            </HelpTip>
          </div>
        </div>
      </div>

      <form className="money-form" onSubmit={handleSubmit}>
        <label>
          Money you have now
          <span className="input-affix input-affix-prefix">
            <span className="input-affix-mark" aria-hidden="true">
              $
            </span>
            <input
              type="text"
              inputMode="decimal"
              placeholder="250000"
              value={savingsInput}
              onChange={(event) => setSavingsInput(event.target.value)}
            />
          </span>
        </label>
        <div className="money-field">
          <div className="field-label-with-help">
            <label htmlFor="annual-return">Annual return</label>
            <HelpTip
              id="annual-return-help"
              label="What annual return means"
              open={returnHelpOpen}
              onToggle={() => setReturnHelpOpen((open) => !open)}
            >
              Portfolio growth. Default is 5%.
            </HelpTip>
          </div>
          <span className="input-affix input-affix-suffix">
            <input
              id="annual-return"
              type="number"
              min={-20}
              max={15}
              step={0.5}
              value={returnInput}
              onChange={(event) => setReturnInput(event.target.value)}
            />
            <span className="input-affix-mark" aria-hidden="true">
              %
            </span>
          </span>
        </div>
        <div className="money-field">
          <div className="field-label-with-help">
            <label htmlFor="stage-drop">Stage drop</label>
            <HelpTip
              id="stage-drop-help"
              label="What stage drop means"
              open={dropHelpOpen}
              onToggle={() => setDropHelpOpen((open) => !open)}
              align="end"
            >
              Percent less at each life stage. Default is 15%.
            </HelpTip>
          </div>
          <span className="input-affix input-affix-suffix">
            <input
              id="stage-drop"
              type="number"
              min={0}
              max={50}
              step={1}
              value={dropInput}
              onChange={(event) => setDropInput(event.target.value)}
            />
            <span className="input-affix-mark" aria-hidden="true">
              %
            </span>
          </span>
        </div>
        <div className="money-action">
          <span className="money-action-label" aria-hidden="true">
            &nbsp;
          </span>
          <button type="submit">Update spend plan</button>
        </div>
      </form>
      {error ? <p className="error">{error}</p> : null}

      {plan.length === 0 ? (
        <p className="empty spend-empty">
          Add the money you have now to see a yearly spend path that ends at zero.
        </p>
      ) : (
        <>
          <div className="stat-grid spend-stats">
            <article className="stat-card">
              <p className="stat-label">This year's pace</p>
              <p className="stat-value">{formatMoney(thisYear.annualSpend)}</p>
              <p className="stat-note">
                Full-year rate for {thisYear.year}
              </p>
            </article>
            <article className="stat-card">
              <p className="stat-label">Next life stage</p>
              <p className="stat-value">
                {nextStage ? formatMoney(nextStage.annualSpend) : '—'}
              </p>
              <p className="stat-note">
                {nextStage
                  ? `Starts around age ${thisYear.stageEndAge} (${Math.round(profile.stageDrop * 1000) / 10}% lower)`
                  : 'The timeline stays in this life stage'}
              </p>
            </article>
            <article className="stat-card">
              <p className="stat-label">Final stage pace</p>
              <p className="stat-value">{formatMoney(lastYear.annualSpend)}</p>
              <p className="stat-note">
                Until {lastYear.year} (then the balance is zero)
              </p>
            </article>
            <article className="stat-card">
              <p className="stat-label">Starting money</p>
              <p className="stat-value">{formatMoney(profile.savings ?? 0)}</p>
              <p className="stat-note">
                Growing at {Math.round(profile.annualReturn * 1000) / 10}% each year while you spend it
                down
              </p>
            </article>
          </div>

          <div className="spend-chart-shell" ref={chartShellRef}>
            {chartTip ? (
              <div
                className="spend-tooltip"
                role="tooltip"
                style={{ left: chartTip.left }}
              >
                <strong>
                  {chartTip.year.year} · age {chartTip.year.age}
                </strong>
                <span>{formatMoney(chartTip.year.annualSpend)} yearly pace</span>
                <span>{formatMoney(chartTip.year.spend)} planned this year</span>
                <span>
                  {formatMoney(Math.max(0, chartTip.year.balanceAfter))} left after
                </span>
              </div>
            ) : null}
            <div className="spend-chart-wrap">
              <svg
                className="spend-chart"
                viewBox={`0 0 ${Math.max(640, plan.length * 18)} 268`}
                role="img"
                aria-label="Yearly spending plan by life stage"
                onMouseLeave={() => setChartTip(null)}
              >
                {plan.map((year, index) => {
                  const chartWidth = Math.max(640, plan.length * 18)
                  const gap = 4
                  const barWidth = Math.max(6, (chartWidth - 48) / plan.length - gap)
                  const x = 36 + index * (barWidth + gap)
                  const height = maxAnnual > 0 ? (year.annualSpend / maxAnnual) * 168 : 0
                  const y = 208 - height
                  const showLabel =
                    index === 0 ||
                    index === plan.length - 1 ||
                    year.year % 5 === 0
                  const hovered = chartTip?.year.year === year.year
                  return (
                    <g key={year.year} className={hovered ? 'is-hovered' : undefined}>
                      <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={height}
                        rx="3"
                        fill={WINDOW_COLORS[year.stageIndex % WINDOW_COLORS.length]}
                        style={{ ['--i' as string]: index }}
                      />
                      <rect
                        className="spend-chart-hit"
                        x={x - gap / 2}
                        y="28"
                        width={barWidth + gap}
                        height="180"
                        onMouseEnter={(event) => showChartTip(event, year)}
                        onMouseMove={(event) => showChartTip(event, year)}
                      />
                      {showLabel ? (
                        <text
                          x={x + barWidth / 2}
                          y="230"
                          textAnchor="middle"
                          className="spend-chart-label"
                        >
                          {year.year}
                        </text>
                      ) : null}
                    </g>
                  )
                })}
                <text x="8" y="18" className="spend-chart-label">
                  {formatMoney(maxAnnual)}
                </text>
                <text x="8" y="208" className="spend-chart-label">
                  $0
                </text>
              </svg>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
