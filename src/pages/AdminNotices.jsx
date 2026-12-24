import { useEffect, useRef, useState } from 'react'
import { FileText, Image as ImageIcon, Plus, Trash2 } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { supabase } from '../lib/supabase'
import { PageShell, SpotlightCard } from '../components/DesignUI'

const AdminNotices = () => {
  const { user, loading } = useAuth()
  const [isAdmin, setIsAdmin] = useState(null)
  const [notices, setNotices] = useState([])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [attachment, setAttachment] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const attachmentInput = useRef(null)

  useEffect(() => {
    if (!user) return
    const load = async () => {
      const { data: admin, error: adminError } = await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle()
      if (adminError) {
        setError(adminError.message)
        setIsAdmin(false)
        return
      }
      setIsAdmin(Boolean(admin))
      if (!admin) return
      const { data, error: queryError } = await supabase.from('notices').select('id, title, message, active, attachment_path, attachment_name, attachment_type, created_at').order('created_at', { ascending: false })
      if (queryError) setError(queryError.message)
      else setNotices(data ?? [])
    }
    load()
  }, [user])

  const createNotice = async (event) => {
    event.preventDefault()
    setError('')
    setStatus('')
    if (!message.trim() && !attachment) {
      setError('Add notice text or attach a PDF, text file, or image.')
      return
    }
    if (attachment && attachment.size > 10 * 1024 * 1024) {
      setError('Attachments must be 10 MB or smaller.')
      return
    }
    const extension = attachment?.name.split('.').pop()?.toLowerCase()
    const contentTypeByExtension = {
      pdf: 'application/pdf',
      txt: 'text/plain',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp'
    }
    const contentType = extension ? contentTypeByExtension[extension] : ''
    if (attachment && (!contentType || (attachment.type && attachment.type !== contentType && attachment.type !== 'application/octet-stream'))) {
      setError('Choose a PDF, text file, or JPEG, PNG, GIF, or WebP image.')
      return
    }

    setSubmitting(true)
    let attachmentPath = null
    if (attachment) {
      attachmentPath = `${user.id}/${crypto.randomUUID()}.${extension}`
      const { error: uploadError } = await supabase.storage.from('notices').upload(attachmentPath, attachment, {
        contentType,
        upsert: false
      })
      if (uploadError) {
        setError(uploadError.message)
        setSubmitting(false)
        return
      }
    }

    const notice = {
      created_by: user.id,
      title: title.trim(),
      message: message.trim(),
      attachment_path: attachmentPath,
      attachment_name: attachment?.name ?? null,
      attachment_type: attachment ? contentType : null
    }
    const { data, error: insertError } = await supabase.from('notices')
      .insert(notice)
      .select('id, title, message, active, attachment_path, attachment_name, attachment_type, created_at')
      .single()

    if (insertError) {
      setError(insertError.message)
      if (attachmentPath) {
        const { error: cleanupError } = await supabase.storage.from('notices').remove([attachmentPath])
        if (cleanupError) setError(`${insertError.message} The uploaded attachment could not be cleaned up: ${cleanupError.message}`)
      }
    } else {
      setNotices((current) => [data, ...current])
      setTitle('')
      setMessage('')
      setAttachment(null)
      if (attachmentInput.current) attachmentInput.current.value = ''
      setStatus('Notice published on the notice board.')
    }
    setSubmitting(false)
  }

  const deleteNotice = async (id) => {
    setError('')
    const notice = notices.find((item) => item.id === id)
    const { error: deleteError } = await supabase.from('notices').delete().eq('id', id)
    if (deleteError) {
      setError(deleteError.message)
      return
    }
    setNotices((current) => current.filter((item) => item.id !== id))
    if (notice?.attachment_path) {
      const { error: cleanupError } = await supabase.storage.from('notices').remove([notice.attachment_path])
      if (cleanupError) setError(`Notice deleted, but its attachment could not be removed: ${cleanupError.message}`)
    }
  }

  if (loading || isAdmin === null) return <div className="container auth-loading">Checking your admin access...</div>
  if (!user || (!isAdmin && !error)) return <Navigate to="/dashboard" replace />
  if (error && !isAdmin) return <div className="container auth-loading" role="alert">Unable to verify admin access: {error}</div>

  return (
    <PageShell accent="amber">
      <div className="container dashboard-page animate-fade-in">
        <p className="eyebrow">ADMIN COMMUNICATIONS</p>
        <h1>Notice <span className="font-serif-accent text-gradient">board</span></h1>
        <p className="dashboard-subtitle">Publish text notices or attach a PDF, text file, or image for students to view on the notice board.</p>
        <SpotlightCard as="form" className="notice-form" onSubmit={createNotice}>
          <label htmlFor="notice-title">Notice title</label>
          <input id="notice-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required placeholder="October contest registration is open" />
          <label htmlFor="notice-message">Notice text <span>(optional when attaching a file)</span></label>
          <textarea id="notice-message" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={500} rows={4} placeholder="Register before the contest begins." />
          <label htmlFor="notice-attachment">Attachment <span>(optional, max 10 MB)</span></label>
          <input
            ref={attachmentInput}
            id="notice-attachment"
            type="file"
            accept=".pdf,.txt,.jpg,.jpeg,.png,.gif,.webp,application/pdf,text/plain,image/jpeg,image/png,image/gif,image/webp"
            onChange={(event) => setAttachment(event.target.files?.[0] ?? null)}
          />
          {attachment && (
            <span className="notice-selected-file">
              {attachment.type.startsWith('image/') ? <ImageIcon size={16} /> : <FileText size={16} />}
              {attachment.name}
            </span>
          )}
          {error && <p className="form-message form-error">{error}</p>}
          {status && <p className="form-message form-success">{status}</p>}
          <button className="btn-primary" type="submit" disabled={submitting} style={{ justifySelf: 'start' }}><Plus size={18} /> {submitting ? 'Publishing...' : 'Publish notice'}</button>
        </SpotlightCard>
        <div className="notice-admin-list">
          {notices.map((notice) => (
            <SpotlightCard as="article" className="notice-admin-row" key={notice.id}>
              <div>
                <strong>{notice.title}</strong>
                {notice.message && <span>{notice.message}</span>}
                {notice.attachment_name && <small>{notice.attachment_name}</small>}
                <small>{new Date(notice.created_at).toLocaleString()}</small>
              </div>
              <button className="btn-secondary notice-delete" type="button" onClick={() => deleteNotice(notice.id)} aria-label={`Delete ${notice.title}`}><Trash2 size={17} /></button>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </PageShell>
  )
}

export default AdminNotices
