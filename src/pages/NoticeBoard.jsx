import { useEffect, useState } from 'react'
import { AlertCircle, Bell, CalendarDays, Download, FileText, Image as ImageIcon } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { PageShell, SpotlightCard } from '../components/DesignUI'

const NoticeBoard = () => {
  const [notices, setNotices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadNotices = async () => {
      const { data, error: queryError } = await supabase
        .from('notices')
        .select('id, title, message, attachment_path, attachment_name, attachment_type, created_at')
        .eq('active', true)
        .order('created_at', { ascending: false })

      if (queryError) setError(queryError.message)
      else setNotices(data ?? [])
      setLoading(false)
    }

    loadNotices()
  }, [])

  const getAttachmentUrl = (path) => supabase.storage.from('notices').getPublicUrl(path).data.publicUrl

  return (
    <PageShell accent="amber">
      <div className="container dashboard-page animate-fade-in notice-board-page">
        <p className="eyebrow"><Bell size={14} /> CAMPUS UPDATES</p>
        <h1>Notice <span className="font-serif-accent text-gradient">board</span></h1>
        <p className="dashboard-subtitle">Announcements, updates, and documents from the CP Wing team.</p>

        {loading ? (
          <div className="auth-loading">Loading notices...</div>
        ) : error ? (
          <div className="dashboard-empty-state" role="alert"><AlertCircle size={18} /> {error}</div>
        ) : notices.length === 0 ? (
          <div className="dashboard-empty-state">There are no notices yet.</div>
        ) : (
          <section className="notice-board-list" aria-label="Published notices">
            {notices.map((notice) => {
              const attachmentUrl = notice.attachment_path ? getAttachmentUrl(notice.attachment_path) : ''
              const isImage = notice.attachment_type?.startsWith('image/')

              return (
                <SpotlightCard as="article" className="notice-board-item" key={notice.id}>
                  <div className="notice-board-heading">
                    <h2>{notice.title}</h2>
                    <time dateTime={notice.created_at}>
                      <CalendarDays size={15} />
                      {new Date(notice.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </time>
                  </div>
                  {notice.message && <p className="notice-board-message">{notice.message}</p>}
                  {attachmentUrl && (
                    <div className="notice-board-attachment">
                      {isImage && (
                        <a href={attachmentUrl} target="_blank" rel="noreferrer" aria-label={`Open image: ${notice.attachment_name}`}>
                          <img src={attachmentUrl} alt={notice.attachment_name || notice.title} loading="lazy" />
                        </a>
                      )}
                      <a className="btn-secondary notice-attachment-link" href={attachmentUrl} target="_blank" rel="noreferrer">
                        {isImage ? <ImageIcon size={17} /> : <FileText size={17} />}
                        <span>{notice.attachment_name || 'View attachment'}</span>
                        <Download size={15} />
                      </a>
                    </div>
                  )}
                </SpotlightCard>
              )
            })}
          </section>
        )}
      </div>
    </PageShell>
  )
}

export default NoticeBoard
