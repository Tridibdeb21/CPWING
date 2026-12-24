import { useState } from 'react'
import { ArrowLeft, CheckCircle2, MessageSquare, Send } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { supabase } from '../lib/supabase'
import { PageShell, SpotlightCard } from '../components/DesignUI'

const Feedback = () => {
  const { user } = useAuth()
  const [category, setCategory] = useState('General')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const submitFeedback = async (event) => {
    event.preventDefault()
    setSending(true)
    setStatus('')
    setError('')
    const { error: submitError } = await supabase.from('feedback').insert({ user_id: user.id, category, message })
    if (submitError) setError(submitError.message)
    else { setMessage(''); setStatus('Thank you. Your feedback was sent to the CPWING team.') }
    setSending(false)
  }

  return (
    <PageShell accent="violet">
      <div className="container feedback-page animate-fade-in">
        <p className="eyebrow"><MessageSquare size={14} /> HELP US IMPROVE</p>
        <h1>Send <span className="font-serif-accent text-gradient">feedback</span></h1>
        <p className="dashboard-subtitle">Share an idea, report a problem, or tell us how your contest experience felt.</p>
        <SpotlightCard as="form" className="feedback-form" onSubmit={submitFeedback}>
          <label htmlFor="feedback-category">Category</label>
          <select id="feedback-category" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>General</option>
            <option>Contest</option>
            <option>Learning</option>
            <option>Technical</option>
          </select>
          <label htmlFor="feedback-message" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Your feedback</span>
            <small style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '0.72rem' }}>{message.length} / 2000</small>
          </label>
          <textarea id="feedback-message" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={2000} rows={8} required placeholder="Write your feedback here..." />
          {error && <p className="form-message form-error">{error}</p>}
          {status && <p className="form-message form-success"><CheckCircle2 size={16} /> {status}</p>}
          <button className="btn-primary" type="submit" disabled={sending} style={{ justifySelf: 'start' }}>
            <Send size={17} /> {sending ? 'Sending...' : 'Send feedback'}
          </button>
        </SpotlightCard>
        <Link className="history-back" to="/dashboard"><ArrowLeft size={16} /> Back to dashboard</Link>
      </div>
    </PageShell>
  )
}

export default Feedback
