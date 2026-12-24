import { useEffect, useState } from 'react'
import { AlertCircle, Award, CalendarDays, Download, ExternalLink, MapPin, Printer, Search, Users, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { PageShell } from '../components/DesignUI'

const teamHistoryColumns = 'id, contest_type, contest_name, contest_date, contest_url, venue, description, team_rank, team_members, team_member_batches, team_member_profile_urls, photo_path, photo_name'

const TeamAchievements = () => {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState('all')
  const [sortBy, setSortBy] = useState('date-newest')

  useEffect(() => {
    const loadEntries = async () => {
      const { data, error: queryError } = await supabase
        .from('icpc_team_history')
        .select(teamHistoryColumns)
        .order('contest_date', { ascending: false })

      if (queryError) setError(queryError.message)
      else setEntries(data ?? [])
      setLoading(false)
    }

    loadEntries()
  }, [])

  const getPhotoUrl = (path) => supabase.storage.from('team-history').getPublicUrl(path).data.publicUrl
  const rankNumber = (rank) => {
    const match = rank.match(/\d+/)
    return match ? Number(match[0]) : Number.POSITIVE_INFINITY
  }
  const years = [...new Set(entries.map((entry) => entry.contest_date.slice(0, 4)))].sort((a, b) => b.localeCompare(a))
  const yearCounts = entries.reduce((counts, entry) => {
    const year = entry.contest_date.slice(0, 4)
    counts[year] = (counts[year] || 0) + 1
    return counts
  }, {})
  const rankedEntries = entries.filter((entry) => Number.isFinite(rankNumber(entry.team_rank)))
  const bestResult = rankedEntries.sort((a, b) => rankNumber(a.team_rank) - rankNumber(b.team_rank))[0]
  const searchTerm = search.trim().toLowerCase()
  const visibleEntries = entries
    .filter((entry) => {
      const searchableText = [
        entry.contest_name,
        entry.contest_type,
        entry.team_rank,
        entry.venue,
        entry.description,
        ...entry.team_members
      ].join(' ').toLowerCase()
      return (!searchTerm || searchableText.includes(searchTerm))
        && (typeFilter === 'all' || entry.contest_type === typeFilter)
        && (yearFilter === 'all' || entry.contest_date.startsWith(yearFilter))
    })
    .sort((a, b) => {
      if (sortBy === 'date-oldest') return a.contest_date.localeCompare(b.contest_date)
      if (sortBy === 'rank-best') return rankNumber(a.team_rank) - rankNumber(b.team_rank)
      if (sortBy === 'rank-worst') return rankNumber(b.team_rank) - rankNumber(a.team_rank)
      return b.contest_date.localeCompare(a.contest_date)
    })

  const exportCsv = () => {
    const escapeCell = (value) => {
      const text = String(value ?? '')
      const safeText = /^[=+\-@]/.test(text) ? `'${text}` : text
      return `"${safeText.replace(/"/g, '""')}"`
    }
    const rows = [
      ['Type', 'Contest', 'Contest date', 'Team rank', 'Venue', 'Team members', 'Member profiles', 'Official standings', 'Details'],
      ...visibleEntries.map((entry) => [
        entry.contest_type,
        entry.contest_name,
        entry.contest_date,
        entry.team_rank,
        entry.venue,
        entry.team_members.map((member, index) => `${member} (Batch ${entry.team_member_batches?.[index] || ''})`).join('; '),
        entry.team_member_profile_urls?.filter(Boolean).join('; '),
        entry.contest_url,
        entry.description
      ])
    ]
    const csv = `\uFEFF${rows.map((row) => row.map(escapeCell).join(',')).join('\r\n')}`
    const downloadUrl = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const downloadLink = document.createElement('a')
    downloadLink.href = downloadUrl
    downloadLink.download = 'icpc-iupc-team-results.csv'
    downloadLink.click()
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
  }

  useEffect(() => {
    if (!selectedPhoto) return undefined

    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSelectedPhoto(null)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [selectedPhoto])

  return (
    <PageShell accent="indigo">
      <div className="container dashboard-page animate-fade-in team-history-page">
        <p className="eyebrow"><Award size={14} /> COMPETITIVE PROGRAMMING</p>
        <h1>ICPC / IUPC <span className="font-serif-accent text-gradient">teams</span></h1>
        <p className="dashboard-subtitle">A record of our teams, contests, and results.</p>

        {loading ? (
          <div className="auth-loading">Loading team results...</div>
        ) : error ? (
          <div className="dashboard-empty-state" role="alert"><AlertCircle size={18} /> {error}</div>
        ) : entries.length === 0 ? (
          <div className="dashboard-empty-state">No team results have been published yet.</div>
        ) : (
          <>
            <section className="team-history-stats" aria-label="Team results summary">
              <article><span>Total contests</span><strong>{entries.length}</strong></article>
              <article><span>ICPC contests</span><strong>{entries.filter((entry) => entry.contest_type === 'ICPC').length}</strong></article>
              <article><span>IUPC contests</span><strong>{entries.filter((entry) => entry.contest_type === 'IUPC').length}</strong></article>
              <article><span>Best rank</span><strong>{bestResult?.team_rank || '—'}</strong></article>
            </section>
            <div className="team-history-year-summary" aria-label="Participation by year">
              <strong>Participation by year</strong>
              {years.map((year) => <span key={year}>{year}<b>{yearCounts[year]}</b></span>)}
            </div>

            <section className="team-history-controls" aria-label="Search and filter team results">
              <label className="team-history-search">
                <Search size={17} />
                <input aria-label="Search contests and team members" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search contests or team members" />
              </label>
              <label>
                <span>Type</span>
                <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                  <option value="all">All contest types</option>
                  <option value="ICPC">ICPC</option>
                  <option value="IUPC">IUPC</option>
                </select>
              </label>
              <label>
                <span>Year</span>
                <select value={yearFilter} onChange={(event) => setYearFilter(event.target.value)}>
                  <option value="all">All years</option>
                  {years.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </label>
              <label>
                <span>Sort by</span>
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                  <option value="date-newest">Newest contest</option>
                  <option value="date-oldest">Oldest contest</option>
                  <option value="rank-best">Best rank</option>
                  <option value="rank-worst">Worst rank</option>
                </select>
              </label>
              <div className="team-history-export-buttons">
                <button className="btn-secondary" type="button" onClick={exportCsv} disabled={visibleEntries.length === 0}>
                  <Download size={16} /> Export CSV
                </button>
                <button className="btn-secondary" type="button" onClick={() => window.print()} disabled={visibleEntries.length === 0}>
                  <Printer size={16} /> Print / Save PDF
                </button>
              </div>
            </section>

            {visibleEntries.length === 0 ? (
              <div className="dashboard-empty-state team-history-no-results">No results match the current search and filters.</div>
            ) : (
              <div className="team-history-table-wrap">
                <table className="team-history-table">
                  <thead>
                    <tr>
                      <th scope="col">Contest</th>
                      <th scope="col"><CalendarDays size={15} /> Contest date</th>
                      <th scope="col"><Award size={15} /> Team rank</th>
                      <th scope="col"><Users size={15} /> Team members</th>
                      <th scope="col">Image</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleEntries.map((entry) => {
                      const photoUrl = getPhotoUrl(entry.photo_path)
                      const photoAlt = entry.photo_name || `${entry.contest_name} team`

                      return (
                        <tr key={entry.id}>
                          <td>
                            <span className={`team-history-type team-history-type-${entry.contest_type.toLowerCase()}`}>{entry.contest_type}</span>
                            <strong className="team-history-contest">{entry.contest_name}</strong>
                            {entry.venue && <span className="team-history-venue"><MapPin size={14} /> {entry.venue}</span>}
                            {entry.description && <p className="team-history-description">{entry.description}</p>}
                            {entry.contest_url && (
                              <a className="team-history-contest-link" href={entry.contest_url} target="_blank" rel="noreferrer">
                                <ExternalLink size={14} /> Official standings
                              </a>
                            )}
                          </td>
                          <td className="team-history-date">
                            {new Date(`${entry.contest_date}T00:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>
                          <td className="team-history-rank-cell"><span className="team-history-rank">{entry.team_rank}</span></td>
                          <td>
                            <ul className="team-history-members">
                              {entry.team_members.map((member, index) => {
                                const profileUrl = entry.team_member_profile_urls?.[index]
                                return (
                                  <li key={`${member}-${index}`}>
                                    {profileUrl ? <a href={profileUrl} target="_blank" rel="noreferrer">{member}</a> : <span>{member}</span>}
                                    {entry.team_member_batches?.[index] && <small>Batch {entry.team_member_batches[index]}</small>}
                                  </li>
                                )
                              })}
                            </ul>
                          </td>
                          <td>
                            <button
                              className="team-history-photo-button"
                              type="button"
                              onClick={() => setSelectedPhoto({ url: photoUrl, alt: photoAlt })}
                              aria-label={`View team photo for ${entry.contest_name}`}
                              aria-haspopup="dialog"
                            >
                              <img src={photoUrl} alt={photoAlt} loading="lazy" />
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
      {selectedPhoto && (
        <div
          className="team-image-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Team photo"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedPhoto(null)
          }}
        >
          <button className="team-image-close" type="button" onClick={() => setSelectedPhoto(null)} aria-label="Close image">
            <X size={22} />
          </button>
          <img src={selectedPhoto.url} alt={selectedPhoto.alt} />
        </div>
      )}
    </PageShell>
  )
}

export default TeamAchievements
