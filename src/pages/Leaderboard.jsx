import { useEffect, useState } from 'react'
import { Crown, Filter, Medal, Search, Trophy } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { getRatingTier } from '../utils/ratingTier'
import { PageShell, SpotlightCard } from '../components/DesignUI'

const Leaderboard = () => {
  const [profiles, setProfiles] = useState([])
  const [ratings, setRatings] = useState([])
  const [batch, setBatch] = useState('all')
  const [department, setDepartment] = useState('all')
  const [month, setMonth] = useState('latest')
  const [mode, setMode] = useState('university')
  const [search, setSearch] = useState('')
  const [cfRatings, setCfRatings] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadLeaderboard = async () => {
      const [{ data: profileData, error: profileError }, { data: ratingData, error: ratingError }] = await Promise.all([
        supabase.from('public_leaderboard_profiles').select('id, full_name, student_id, department, batch, codeforces_handle'),
        supabase.from('public_university_ratings').select('user_id, month, rating, rating_change, contest_count, platform').order('month', { ascending: false })
      ])
      if (profileError || ratingError) setError(profileError?.message || ratingError?.message || 'Unable to load leaderboard.')
      else {
        setProfiles(profileData ?? [])
        setRatings(ratingData ?? [])
        const handles = (profileData ?? []).map((profile) => profile.codeforces_handle).filter(Boolean)
        if (handles.length) {
          const response = await fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handles.join(';'))}`)
          const data = await response.json()
          if (data.status === 'OK') setCfRatings(Object.fromEntries(data.result.map((item) => [item.handle.toLowerCase(), item.rating ?? null])))
        }
      }
      setLoading(false)
    }
    loadLeaderboard()
  }, [])

  const months = [...new Set(ratings.map((rating) => rating.month))].sort().reverse()
  const visibleMonth = month === 'latest' ? months[0] : month
  const latestByUser = {}
  for (const rating of ratings) if (rating.month === visibleMonth && !latestByUser[rating.user_id]) latestByUser[rating.user_id] = rating
  const contestCounts = ratings.reduce((counts, rating) => ({ ...counts, [rating.user_id]: (counts[rating.user_id] ?? 0) + (rating.contest_count ?? 0) }), {})
  const rows = profiles
    .filter((profile) => (batch === 'all' || profile.batch === batch) && (department === 'all' || profile.department === department) && (`${profile.full_name ?? ''} ${profile.student_id ?? ''} ${profile.codeforces_handle ?? ''}`.toLowerCase().includes(search.toLowerCase())))
    .map((profile) => ({
      ...profile,
      rating: mode === 'codeforces' ? (cfRatings[profile.codeforces_handle?.toLowerCase()] ?? 0) : (latestByUser[profile.id]?.rating ?? 1000),
      ratingChange: mode === 'codeforces' ? 0 : (latestByUser[profile.id]?.rating_change ?? 0),
      contestCount: contestCounts[profile.id] ?? 0
    }))
    .sort((a, b) => b.rating - a.rating || (a.full_name || '').localeCompare(b.full_name || ''))
  const batches = [...new Set(profiles.map((profile) => profile.batch).filter(Boolean))].sort()
  const departments = [...new Set(profiles.map((profile) => profile.department).filter(Boolean))].sort()

  const podium = rows.length >= 3 ? [rows[1], rows[0], rows[2]] : []
  const podiumMeta = [
    { place: 2, cls: 'podium-silver', icon: <Medal size={20} /> },
    { place: 1, cls: 'podium-gold', icon: <Crown size={24} /> },
    { place: 3, cls: 'podium-bronze', icon: <Medal size={20} /> }
  ]

  return (
    <PageShell accent="gold">
      <div className="container leaderboard-page animate-fade-in">
        <div className="leaderboard-heading">
          <div>
            <p className="eyebrow"><Trophy size={14} /> UNIVERSITY STANDINGS</p>
            <h1>CPWING <span className="font-serif-accent text-gradient">leaderboard</span></h1>
            <p className="dashboard-subtitle">See how students are progressing in monthly university contests.</p>
          </div>
          <Trophy className="leaderboard-trophy" size={56} />
        </div>

        <div className="leaderboard-filters glass-panel">
          <div className="filter-label"><Filter size={16} /> Filters</div>
          <label>Ranking<select value={mode} onChange={(event) => setMode(event.target.value)}><option value="university">Monthly contest rating</option><option value="codeforces">Codeforces current rating</option></select></label>
          <label className="leaderboard-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, ID, or handle" /></label>
          <label>Batch<select value={batch} onChange={(event) => setBatch(event.target.value)}><option value="all">All batches</option>{batches.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          <label>Department<select value={department} onChange={(event) => setDepartment(event.target.value)}><option value="all">All departments</option>{departments.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
          {mode === 'university' && <label>Month<select value={month} onChange={(event) => setMonth(event.target.value)}><option value="latest">Latest month</option>{months.map((value) => <option key={value} value={value}>{new Date(`${value}T00:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</option>)}</select></label>}
        </div>

        {loading ? (
          <div className="auth-loading">Loading leaderboard...</div>
        ) : error ? (
          <div className="dashboard-empty-state leaderboard-error">{error}</div>
        ) : rows.length === 0 ? (
          <div className="dashboard-empty-state">No students match these filters.</div>
        ) : (
          <>
            {podium.length === 3 && (
              <div className="lb-podium">
                {podium.map((entry, idx) => {
                  const meta = podiumMeta[idx]
                  const tier = mode === 'codeforces' && !entry.rating ? null : getRatingTier(entry.rating)
                  return (
                    <SpotlightCard key={entry.id} className={`lb-podium-card ${meta.cls}`}>
                      <div className="lb-podium-badge">
                        {meta.icon}
                        <span>#{meta.place}</span>
                      </div>
                      <h3>{entry.full_name || 'Unnamed student'}</h3>
                      <p className="lb-podium-meta">{entry.department || '-'}{entry.batch ? ` · ${entry.batch}` : ''}</p>
                      <div className="lb-podium-rating">{mode === 'codeforces' ? (entry.rating || 'Unrated') : entry.rating}</div>
                      {tier && <span className="rating-tier" style={{ color: tier.color }}>{tier.name}</span>}
                    </SpotlightCard>
                  )
                })}
              </div>
            )}

            <div className="leaderboard-table-wrap glass-panel">
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Student</th>
                    <th>Department</th>
                    <th>Batch</th>
                    <th>{mode === 'university' ? 'Monthly rating' : 'Codeforces rating'}</th>
                    <th>Tier</th>
                    <th>{mode === 'university' ? 'Change' : 'Handle'}</th>
                    <th>Contests</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => {
                    const tier = mode === 'codeforces' && !row.rating ? null : getRatingTier(row.rating)
                    return (
                      <tr key={row.id} className={index < 3 ? `lb-row-top lb-row-${index + 1}` : ''}>
                        <td className="leaderboard-rank">
                          <span className={`lb-rank-pill ${index === 0 ? 'is-gold' : index === 1 ? 'is-silver' : index === 2 ? 'is-bronze' : ''}`}>
                            {index + 1}
                          </span>
                        </td>
                        <td><strong>{row.full_name || 'Unnamed student'}</strong></td>
                        <td>{row.department || '-'}</td>
                        <td>{row.batch || '-'}</td>
                        <td className="leaderboard-rating">{mode === 'codeforces' ? (row.rating || 'Unrated') : row.rating}</td>
                        <td>{tier ? <span className="rating-tier" style={{ color: tier.color }}>{tier.name}</span> : 'Unrated'}</td>
                        <td className={mode === 'university' ? (row.ratingChange >= 0 ? 'rating-positive' : 'rating-negative') : ''}>
                          {mode === 'university' ? `${row.ratingChange >= 0 ? '+' : ''}${row.ratingChange}` : row.codeforces_handle || '-'}
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)' }}>{row.contestCount}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <style>{`
        .lb-podium {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.15rem;
          align-items: end;
          margin-bottom: 1.75rem;
        }
        .lb-podium-card {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.45rem;
          padding: 1.65rem 1.25rem;
          border-radius: 24px;
        }
        .podium-gold {
          padding-top: 2.3rem;
          padding-bottom: 2rem;
          border-color: rgba(251, 191, 36, 0.55);
          background: radial-gradient(ellipse 80% 70% at 50% 0%, rgba(251, 191, 36, 0.16), transparent 65%), var(--surface-card);
          --accent-rgb: 251, 191, 36;
        }
        .podium-silver {
          border-color: rgba(148, 163, 184, 0.45);
          background: radial-gradient(ellipse 80% 70% at 50% 0%, rgba(148, 163, 184, 0.12), transparent 65%), var(--surface-card);
        }
        .podium-bronze {
          border-color: rgba(217, 119, 6, 0.45);
          background: radial-gradient(ellipse 80% 70% at 50% 0%, rgba(217, 119, 6, 0.12), transparent 65%), var(--surface-card);
        }
        .lb-podium-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.3rem 0.78rem;
          border-radius: 999px;
          font-family: var(--font-mono);
          font-size: 0.78rem;
          font-weight: 800;
          margin-bottom: 0.35rem;
        }
        .podium-gold .lb-podium-badge { color: #fbbf24; background: rgba(251, 191, 36, 0.14); border: 1px solid rgba(251, 191, 36, 0.35); }
        .podium-silver .lb-podium-badge { color: #cbd5e1; background: rgba(148, 163, 184, 0.14); border: 1px solid rgba(148, 163, 184, 0.35); }
        .podium-bronze .lb-podium-badge { color: #fb923c; background: rgba(249, 115, 22, 0.14); border: 1px solid rgba(249, 115, 22, 0.35); }
        [data-theme='light'] .podium-gold .lb-podium-badge { color: #b45309; }
        [data-theme='light'] .podium-silver .lb-podium-badge { color: #475569; }
        [data-theme='light'] .podium-bronze .lb-podium-badge { color: #c2410c; }
        .lb-podium-card h3 { margin: 0; font-size: 1.2rem; color: var(--text-primary); }
        .lb-podium-meta { color: var(--text-muted); font-size: 0.82rem; margin: 0; }
        .lb-podium-rating {
          font-family: var(--font-mono);
          font-size: 2rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0.25rem 0;
        }
        .lb-rank-pill {
          display: inline-grid;
          place-items: center;
          width: 30px;
          height: 30px;
          border-radius: 9px;
          font-family: var(--font-mono);
          font-size: 0.84rem;
          font-weight: 800;
        }
        .lb-rank-pill.is-gold { background: rgba(251, 191, 36, 0.2); color: #fbbf24; border: 1px solid rgba(251, 191, 36, 0.45); }
        .lb-rank-pill.is-silver { background: rgba(148, 163, 184, 0.2); color: #cbd5e1; border: 1px solid rgba(148, 163, 184, 0.4); }
        .lb-rank-pill.is-bronze { background: rgba(249, 115, 22, 0.2); color: #fb923c; border: 1px solid rgba(249, 115, 22, 0.4); }
        @media (max-width: 768px) {
          .lb-podium { grid-template-columns: 1fr; }
          .podium-gold { order: -1; padding-top: 1.65rem; }
        }
      `}</style>
    </PageShell>
  )
}

export default Leaderboard
