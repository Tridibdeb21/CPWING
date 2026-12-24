import { useEffect, useState } from 'react'
import { ArrowLeft, BarChart3, Flame, Medal, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { supabase } from '../lib/supabase'
import { PageShell, SpotlightCard } from '../components/DesignUI'

const RatingAnalytics = () => {
  const { user } = useAuth()
  const [ratings, setRatings] = useState([])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [hoveredIdx, setHoveredIdx] = useState(null)

  useEffect(() => {
    const loadAnalytics = async () => {
      const [{ data: ratingData, error: ratingError }, { data: resultData, error: resultError }] = await Promise.all([
        supabase.from('monthly_ratings').select('month, rating, rating_change').eq('user_id', user.id).eq('platform', 'University Contest').order('month'),
        supabase.from('contest_results').select('rank, contests(month)').eq('user_id', user.id).order('created_at')
      ])
      if (ratingError || resultError) setError(ratingError?.message || resultError?.message || 'Unable to load analytics.')
      else {
        setRatings(ratingData ?? [])
        setResults(resultData ?? [])
      }
      setLoading(false)
    }
    loadAnalytics()
  }, [user.id])

  const bestRank = results.length ? Math.min(...results.map((result) => result.rank)) : '-'
  const averageRank = results.length ? Math.round(results.reduce((total, result) => total + result.rank, 0) / results.length) : '-'
  const participationMonths = new Set(results.map((result) => result.contests?.month).filter(Boolean))
  const maxRating = ratings.length ? Math.max(...ratings.map((rating) => rating.rating)) : 0
  const chartWidth = 760
  const chartHeight = 230
  const padY = 20
  const chartMin = ratings.length ? Math.min(...ratings.map((rating) => rating.rating)) - 40 : 0
  const chartRange = Math.max(maxRating - chartMin, 1)

  const coords = ratings.map((rating, index) => ({
    x: ratings.length === 1 ? chartWidth / 2 : (index / (ratings.length - 1)) * chartWidth,
    y: chartHeight - padY - ((rating.rating - chartMin) / chartRange) * (chartHeight - padY * 2),
    ...rating
  }))

  const linePoints = coords.map((pt) => `${pt.x},${pt.y}`).join(' ')
  const areaPath = coords.length > 0
    ? `M ${coords[0].x},${chartHeight} L ${coords.map((pt) => `${pt.x},${pt.y}`).join(' L ')} L ${coords[coords.length - 1].x},${chartHeight} Z`
    : ''

  return (
    <PageShell accent="indigo">
      <div className="container analytics-page animate-fade-in">
        <div className="history-heading">
          <div>
            <p className="eyebrow"><BarChart3 size={14} /> PERFORMANCE INSIGHTS</p>
            <h1>Rating <span className="font-serif-accent text-gradient">analytics</span></h1>
            <p className="dashboard-subtitle">Understand your progress across university contests.</p>
          </div>
          <BarChart3 className="history-icon" size={54} />
        </div>
        <Link className="history-back" to="/dashboard"><ArrowLeft size={16} /> Back to dashboard</Link>

        {loading ? (
          <div className="auth-loading">Loading analytics...</div>
        ) : error ? (
          <div className="dashboard-empty-state">{error}</div>
        ) : (
          <>
            <section className="analytics-stat-grid">
              <SpotlightCard className="analytics-stat"><Medal size={22} /><span>Best rank</span><strong>#{bestRank}</strong></SpotlightCard>
              <SpotlightCard className="analytics-stat"><BarChart3 size={22} /><span>Average rank</span><strong>{averageRank}</strong></SpotlightCard>
              <SpotlightCard className="analytics-stat"><Flame size={22} /><span>Participation streak</span><strong>{participationMonths.size} month{participationMonths.size === 1 ? '' : 's'}</strong></SpotlightCard>
              <SpotlightCard className="analytics-stat"><TrendingUp size={22} /><span>Personal best</span><strong>{maxRating || '-'}</strong></SpotlightCard>
            </section>

            <section className="analytics-chart-grid">
              <SpotlightCard as="article" className="analytics-chart-card">
                <div className="dashboard-card-heading" style={{ justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                    <TrendingUp size={22} />
                    <h2>Rating graph</h2>
                  </div>
                  {hoveredIdx !== null && coords[hoveredIdx] && (
                    <span className="chip">
                      {new Date(`${coords[hoveredIdx].month}T00:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}: {coords[hoveredIdx].rating}
                    </span>
                  )}
                </div>
                {ratings.length === 0 ? (
                  <div className="dashboard-empty-state">No rating data yet.</div>
                ) : (
                  <>
                    <div className="line-chart-wrap">
                      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-label="Rating history graph">
                        <defs>
                          <linearGradient id="ratingAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.34" />
                            <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        {[0.2, 0.45, 0.7, 0.95].map((ratio) => (
                          <line
                            key={ratio}
                            x1="0"
                            x2={chartWidth}
                            y1={chartHeight * ratio}
                            y2={chartHeight * ratio}
                            stroke="var(--glass-border)"
                            strokeDasharray="4 6"
                          />
                        ))}
                        {areaPath && <path d={areaPath} fill="url(#ratingAreaGrad)" />}
                        <polyline
                          points={linePoints}
                          fill="none"
                          stroke="var(--accent-primary)"
                          strokeWidth="3.5"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />
                        {coords.map((pt, idx) => (
                          <circle
                            key={pt.month}
                            cx={pt.x}
                            cy={pt.y}
                            r={hoveredIdx === idx ? 7.5 : 4.5}
                            fill={hoveredIdx === idx ? 'var(--accent-secondary)' : 'var(--background)'}
                            stroke="var(--accent-primary)"
                            strokeWidth="2.5"
                            style={{ cursor: 'pointer', transition: 'r 0.15s ease' }}
                            onMouseEnter={() => setHoveredIdx(idx)}
                            onMouseLeave={() => setHoveredIdx(null)}
                          />
                        ))}
                      </svg>
                    </div>
                    <div className="chart-labels">
                      {ratings.map((rating) => (
                        <span key={rating.month}>{new Date(`${rating.month}T00:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                      ))}
                    </div>
                  </>
                )}
              </SpotlightCard>

              <SpotlightCard as="article" className="analytics-chart-card">
                <div className="dashboard-card-heading"><BarChart3 size={22} /><h2>Monthly change</h2></div>
                {ratings.length === 0 ? (
                  <div className="dashboard-empty-state">No change data yet.</div>
                ) : (
                  <div className="change-bars">
                    {ratings.map((rating) => (
                      <div className="change-bar-item" key={rating.month}>
                        <span className={rating.rating_change >= 0 ? 'rating-positive' : 'rating-negative'}>
                          {rating.rating_change >= 0 ? '+' : ''}{rating.rating_change}
                        </span>
                        <div
                          className={`change-bar ${rating.rating_change >= 0 ? 'change-bar-positive' : 'change-bar-negative'}`}
                          style={{ height: `${Math.max(12, Math.min(100, Math.abs(rating.rating_change) * 1.5))}%` }}
                        />
                        <small>{new Date(`${rating.month}T00:00:00`).toLocaleDateString('en-US', { month: 'short' })}</small>
                      </div>
                    ))}
                  </div>
                )}
              </SpotlightCard>
            </section>
          </>
        )}
      </div>
    </PageShell>
  )
}

export default RatingAnalytics
