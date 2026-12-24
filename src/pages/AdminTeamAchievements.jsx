import { useEffect, useRef, useState } from 'react'
import { Award, ExternalLink, Image as ImageIcon, Pencil, Plus, Trash2, Users, X } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { supabase } from '../lib/supabase'
import { PageShell, SpotlightCard } from '../components/DesignUI'

const photoTypeByExtension = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp'
}

const AdminTeamAchievements = () => {
  const { user, loading } = useAuth()
  const [isAdmin, setIsAdmin] = useState(null)
  const [entries, setEntries] = useState([])
  const [contestType, setContestType] = useState('ICPC')
  const [contestName, setContestName] = useState('')
  const [contestDate, setContestDate] = useState('')
  const [contestUrl, setContestUrl] = useState('')
  const [venue, setVenue] = useState('')
  const [description, setDescription] = useState('')
  const [teamRank, setTeamRank] = useState('')
  const [teamMembers, setTeamMembers] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [photo, setPhoto] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const photoInput = useRef(null)

  useEffect(() => {
    if (!user) return
    const loadEntries = async () => {
      const { data: admin, error: adminError } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle()

      if (adminError) {
        setError(adminError.message)
        setIsAdmin(false)
        return
      }
      setIsAdmin(Boolean(admin))
      if (!admin) return

      const { data, error: queryError } = await supabase
        .from('icpc_team_history')
        .select('id, contest_type, contest_name, contest_date, contest_url, venue, description, team_rank, team_members, team_member_batches, team_member_profile_urls, photo_path, photo_name, created_at')
        .order('created_at', { ascending: false })

      if (queryError) setError(queryError.message)
      else setEntries(data ?? [])
    }
    loadEntries()
  }, [user])

  const resetForm = () => {
    setEditingId(null)
    setError('')
    setStatus('')
    setContestType('ICPC')
    setContestName('')
    setContestDate('')
    setContestUrl('')
    setVenue('')
    setDescription('')
    setTeamRank('')
    setTeamMembers('')
    setPhoto(null)
    if (photoInput.current) photoInput.current.value = ''
  }

  const editEntry = (entry) => {
    setError('')
    setStatus('')
    setEditingId(entry.id)
    setContestType(entry.contest_type)
    setContestName(entry.contest_name)
    setContestDate(entry.contest_date)
    setContestUrl(entry.contest_url || '')
    setVenue(entry.venue || '')
    setDescription(entry.description || '')
    setTeamRank(entry.team_rank)
    setTeamMembers(entry.team_members.map((member, index) => {
      const batch = entry.team_member_batches?.[index] || ''
      const profileUrl = entry.team_member_profile_urls?.[index] || ''
      return [member, batch, profileUrl].join(' | ')
    }).join('\n'))
    setPhoto(null)
    if (photoInput.current) photoInput.current.value = ''
    document.getElementById('team-history-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const saveEntry = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('')

    const members = teamMembers.split(/\r?\n/).map((line) => {
      const [name, batch, ...profileUrlParts] = line.split('|')
      return { name: name.trim(), batch: (batch || '').trim(), profileUrl: profileUrlParts.join('|').trim() }
    }).filter((member) => member.name || member.batch || member.profileUrl)
    if (members.length === 0) {
      setError('Add at least one team member with their batch number.')
      return
    }
    if (members.some((member) => !member.name || !member.batch)) {
      setError('Enter each team member as Name | Batch number, one member per line.')
      return
    }
    const isWebUrl = (value) => {
      try {
        return ['http:', 'https:'].includes(new URL(value).protocol)
      } catch {
        return false
      }
    }
    if (contestUrl && !isWebUrl(contestUrl)) {
      setError('Enter a valid HTTP or HTTPS contest standings link.')
      return
    }
    if (members.some((member) => member.profileUrl && !isWebUrl(member.profileUrl))) {
      setError('Member profile links must be valid HTTP or HTTPS URLs.')
      return
    }
    if (!photo && !editingId) {
      setError('Choose a team photo to publish this result.')
      return
    }
    if (photo && photo.size > 10 * 1024 * 1024) {
      setError('Team photos must be 10 MB or smaller.')
      return
    }

    let uploadedPhotoPath = null
    if (photo) {
      const extension = photo.name.split('.').pop()?.toLowerCase()
      const contentType = extension ? photoTypeByExtension[extension] : ''
      if (!contentType || (photo.type && photo.type !== contentType && photo.type !== 'application/octet-stream')) {
        setError('Choose a JPEG, PNG, GIF, or WebP image.')
        return
      }

      setSubmitting(true)
      uploadedPhotoPath = `${user.id}/${crypto.randomUUID()}.${extension}`
      const { error: uploadError } = await supabase.storage.from('team-history').upload(uploadedPhotoPath, photo, {
        contentType,
        upsert: false
      })
      if (uploadError) {
        setError(uploadError.message)
        setSubmitting(false)
        return
      }
    } else {
      setSubmitting(true)
    }

    const previousEntry = entries.find((entry) => entry.id === editingId)
    const values = {
      contest_type: contestType,
      contest_name: contestName.trim(),
      contest_date: contestDate,
      contest_url: contestUrl.trim(),
      venue: venue.trim(),
      description: description.trim(),
      team_rank: teamRank.trim(),
      team_members: members.map((member) => member.name),
      team_member_batches: members.map((member) => member.batch),
      team_member_profile_urls: members.map((member) => member.profileUrl),
      photo_path: uploadedPhotoPath || previousEntry?.photo_path,
      photo_name: photo?.name || previousEntry?.photo_name
    }
    const query = editingId
      ? supabase.from('icpc_team_history').update(values).eq('id', editingId)
      : supabase.from('icpc_team_history').insert({ ...values, created_by: user.id })
    const { data, error: saveError } = await query
      .select('id, contest_type, contest_name, contest_date, contest_url, venue, description, team_rank, team_members, team_member_batches, team_member_profile_urls, photo_path, photo_name, created_at')
      .single()

    if (saveError) {
      setError(saveError.message)
      if (uploadedPhotoPath) {
        const { error: cleanupError } = await supabase.storage.from('team-history').remove([uploadedPhotoPath])
        if (cleanupError) setError(`${saveError.message} The uploaded photo could not be cleaned up: ${cleanupError.message}`)
      }
    } else {
      setEntries((current) => editingId
        ? current.map((entry) => entry.id === editingId ? data : entry)
        : [data, ...current])
      const wasEditing = Boolean(editingId)
      resetForm()
      setStatus(wasEditing ? 'Team result updated.' : 'Team result published.')
      if (uploadedPhotoPath && previousEntry?.photo_path) {
        const { error: cleanupError } = await supabase.storage.from('team-history').remove([previousEntry.photo_path])
        if (cleanupError) setError(`Result saved, but the previous photo could not be removed: ${cleanupError.message}`)
      }
    }
    setSubmitting(false)
  }

  const deleteEntry = async (id) => {
    setError('')
    const entry = entries.find((item) => item.id === id)
    const { error: deleteError } = await supabase.from('icpc_team_history').delete().eq('id', id)
    if (deleteError) {
      setError(deleteError.message)
      return
    }
    setEntries((current) => current.filter((item) => item.id !== id))
    if (editingId === id) resetForm()
    if (entry?.photo_path) {
      const { error: cleanupError } = await supabase.storage.from('team-history').remove([entry.photo_path])
      if (cleanupError) setError(`Result deleted, but its team photo could not be removed: ${cleanupError.message}`)
    }
  }

  if (loading || isAdmin === null) return <div className="container auth-loading">Checking your admin access...</div>
  if (!user || (!isAdmin && !error)) return <Navigate to="/dashboard" replace />
  if (error && !isAdmin) return <div className="container auth-loading" role="alert">Unable to verify admin access: {error}</div>

  return (
    <PageShell accent="indigo">
      <div className="container dashboard-page animate-fade-in">
        <p className="eyebrow"><Award size={14} /> ADMIN COMMUNICATIONS</p>
        <h1>{editingId ? 'Edit team' : 'Manage team'} <span className="font-serif-accent text-gradient">results</span></h1>
        <p className="dashboard-subtitle">Add or update ICPC and IUPC results, team details, and photos.</p>

        <SpotlightCard as="form" id="team-history-form" className="team-history-form" onSubmit={saveEntry}>
          <label htmlFor="team-contest-type">Contest type</label>
          <select id="team-contest-type" value={contestType} onChange={(event) => setContestType(event.target.value)}>
            <option value="ICPC">ICPC</option>
            <option value="IUPC">IUPC</option>
          </select>
          <label htmlFor="team-contest-name">Contest name</label>
          <input id="team-contest-name" value={contestName} onChange={(event) => setContestName(event.target.value)} maxLength={160} required placeholder="ICPC Asia Dhaka Regional 2026" />
          <label htmlFor="team-contest-date">Contest date</label>
          <input id="team-contest-date" type="date" value={contestDate} onChange={(event) => setContestDate(event.target.value)} required />
          <label htmlFor="team-contest-venue">Venue <span>(optional)</span></label>
          <input id="team-contest-venue" value={venue} onChange={(event) => setVenue(event.target.value)} maxLength={160} placeholder="Dhaka, Bangladesh" />
          <label htmlFor="team-contest-url">Official standings link <span>(optional)</span></label>
          <input id="team-contest-url" type="url" value={contestUrl} onChange={(event) => setContestUrl(event.target.value)} placeholder="https://..." />
          <label htmlFor="team-contest-description">Contest details <span>(optional)</span></label>
          <textarea id="team-contest-description" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} rows={3} placeholder="A short note about the contest or team performance." />
          <label htmlFor="team-rank">Team rank</label>
          <input id="team-rank" value={teamRank} onChange={(event) => setTeamRank(event.target.value)} maxLength={80} required placeholder="Rank 12" />
          <label htmlFor="team-members">Team members <span>(Name | Batch | Profile URL, one per line)</span></label>
          <textarea id="team-members" value={teamMembers} onChange={(event) => setTeamMembers(event.target.value)} maxLength={4000} rows={4} required placeholder={`Member name 1 | 21 | https://example.com/profile
Member name 2 | 22
Member name 3 | 23`} />
          <label htmlFor="team-photo">Team photo <span>(JPEG, PNG, GIF, or WebP; max 10 MB{editingId ? ', optional to keep current photo' : ''})</span></label>
          <input
            ref={photoInput}
            id="team-photo"
            type="file"
            accept=".jpg,.jpeg,.png,.gif,.webp,image/jpeg,image/png,image/gif,image/webp"
            onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
            required={!editingId}
          />
          {photo && <span className="team-photo-selected"><ImageIcon size={16} /> {photo.name}</span>}
          {editingId && !photo && <span className="team-photo-selected"><ImageIcon size={16} /> Current photo will be kept</span>}
          {error && <p className="form-message form-error">{error}</p>}
          {status && <p className="form-message form-success">{status}</p>}
          <button className="btn-primary" type="submit" disabled={submitting} style={{ justifySelf: 'start' }}>
            <Plus size={18} /> {submitting ? 'Saving...' : editingId ? 'Save changes' : 'Publish result'}
          </button>
          {editingId && (
            <button className="btn-secondary" type="button" onClick={resetForm} style={{ justifySelf: 'start' }}>
              <X size={17} /> Cancel editing
            </button>
          )}
        </SpotlightCard>

        <section className="team-admin-list" aria-label="Published team results">
          <h2><Users size={20} /> Published results</h2>
          {entries.length === 0 ? (
            <div className="dashboard-empty-state">No team results yet.</div>
          ) : entries.map((entry) => (
            <SpotlightCard as="article" className="team-admin-row" key={entry.id}>
              <div>
                <strong>{entry.contest_type}: {entry.contest_name}</strong>
                <span>Contest date: {new Date(`${entry.contest_date}T00:00:00`).toLocaleDateString()} · Rank: {entry.team_rank}</span>
                <span>{entry.team_members.map((member, index) => `${member} (Batch ${entry.team_member_batches?.[index] || '—'})`).join(', ')}</span>
                {entry.venue && <span>Venue: {entry.venue}</span>}
                {entry.contest_url && <a className="team-admin-contest-link" href={entry.contest_url} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Official standings</a>}
                <small>{new Date(entry.created_at).toLocaleString()}</small>
              </div>
              <div className="team-admin-actions">
                <button className="btn-secondary" type="button" onClick={() => editEntry(entry)} aria-label={`Edit ${entry.contest_name} result`}>
                  <Pencil size={16} /> Edit
                </button>
                <button className="btn-secondary notice-delete" type="button" onClick={() => deleteEntry(entry.id)} aria-label={`Delete ${entry.contest_name} result`}>
                  <Trash2 size={17} />
                </button>
              </div>
            </SpotlightCard>
          ))}
        </section>
      </div>
    </PageShell>
  )
}

export default AdminTeamAchievements
