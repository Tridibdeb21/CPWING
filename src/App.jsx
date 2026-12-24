import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, ExternalLink, MessageCircle, Terminal, Map, Trophy, BookOpen, Menu, X, Sun, Moon, Layers, Globe, Heart, Swords, PenTool, UserRound, ChevronDown } from 'lucide-react'
import { AuthProvider } from './context/AuthProvider'
import { useAuth } from './context/useAuth'
import ProtectedRoute from './components/ProtectedRoute'
import { supabase } from './lib/supabase'
import { getReadMessageIds, markMessagesRead } from './utils/notificationReadState'
import ClickSparkles from './components/ClickSparkles'

import Home from './pages/Home'
import TopicDetail from './pages/TopicDetail'
import Resources from './pages/Resources'
import Gallery from './pages/Gallery'
import Learn from './pages/Learn'
import Motivation from './pages/Motivation'
import Roadmap from './pages/Roadmap'
import RoadmapDetail from './pages/RoadmapDetail'
import Blitz from './pages/Blitz'
import Level0 from './pages/Level0'
import Level1 from './pages/Level1'
import OnlineJudges from './pages/OnlineJudges'
import Contests from './pages/Contests'
import Whiteboard from './pages/Whiteboard'
import Login from './pages/Login'
import ResetPassword from './pages/ResetPassword'
import Dashboard from './pages/Dashboard'
import AdminContest from './pages/AdminContest'
import AdminMessages from './pages/AdminMessages'
import Leaderboard from './pages/Leaderboard'
import ContestHistory from './pages/ContestHistory'
import AdminDashboard from './pages/AdminDashboard'
import ContestRegistration from './pages/ContestRegistration'
import AdminRegistrations from './pages/AdminRegistrations'
import RatingAnalytics from './pages/RatingAnalytics'
import Notifications from './pages/Notifications'
import AdminNotices from './pages/AdminNotices'
import AdminGallery from './pages/AdminGallery'
import NoticeBoard from './pages/NoticeBoard'
import TeamAchievements from './pages/TeamAchievements'
import AdminTeamAchievements from './pages/AdminTeamAchievements'
import Feedback from './pages/Feedback'
import AdminFeedback from './pages/AdminFeedback'

const Navbar = ({ theme, toggleTheme }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [profile, setProfile] = useState(null)
  const [latestRating, setLatestRating] = useState(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState([])
  const [unreadMessageCount, setUnreadMessageCount] = useState(0)
  const location = useLocation()
  const { user } = useAuth()

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setIsOpen(false)
      setChatOpen(false)
    })
    return () => cancelAnimationFrame(id)
  }, [location.pathname])

  useEffect(() => {
    const closeMoreMenu = (event) => {
      if (!event.target.closest('.desktop-more-menu, .mobile-more-menu')) setIsOpen(false)
    }
    const closeMoreMenuOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('pointerdown', closeMoreMenu)
    document.addEventListener('keydown', closeMoreMenuOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeMoreMenu)
      document.removeEventListener('keydown', closeMoreMenuOnEscape)
    }
  }, [])

  useEffect(() => {
    if (isOpen && window.matchMedia('(max-width: 900px)').matches) {
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    if (!user) {
      const id = requestAnimationFrame(() => {
        setProfile(null)
        setLatestRating(null)
        setChatMessages([])
        setUnreadMessageCount(0)
      })
      return () => cancelAnimationFrame(id)
    }

    const loadAccountSummary = async () => {
      const [{ data: profileData }, { data: ratingData }] = await Promise.all([
        supabase.from('profiles').select('full_name, student_id, department, batch, codeforces_handle, avatar_url, github_url, linkedin_url, skills, interests').eq('id', user.id).maybeSingle(),
        supabase.from('monthly_ratings').select('rating, rating_change, month').eq('user_id', user.id).order('month', { ascending: false }).limit(1).maybeSingle()
      ])

      setProfile(profileData)
      setLatestRating(ratingData)

      const { data: messages } = await supabase
        .from('admin_messages')
        .select('id, title, message, created_at')
        .or(`recipient_id.is.null,recipient_id.eq.${user.id}`)
        .order('created_at', { ascending: true })
        .limit(50)

      const nextMessages = messages ?? []
      setChatMessages(nextMessages)
      setUnreadMessageCount(nextMessages.filter((message) => !getReadMessageIds(user.id).has(message.id)).length)
    }

    loadAccountSummary()
  }, [user])

  useEffect(() => {
    const handleMessagesRead = (event) => {
      if (event.detail?.userId === user?.id) setUnreadMessageCount(0)
    }
    window.addEventListener('cpwing:messages-read', handleMessagesRead)
    return () => window.removeEventListener('cpwing:messages-read', handleMessagesRead)
  }, [user?.id])

  const toggleChat = () => {
    setChatOpen((open) => {
      if (!open && user) {
        markMessagesRead(user.id, chatMessages.map((message) => message.id))
        setUnreadMessageCount(0)
      }
      return !open
    })
    setIsOpen(false)
  }

  const navLinks = [
    { name: 'Home', path: '/', icon: <Terminal size={16} /> },
    { name: 'Notice Board', path: '/notices', icon: <Bell size={16} /> },
    { name: 'ICPC / IUPC Teams', path: '/team-achievements', icon: <Trophy size={16} /> },
    { name: 'Learn', path: '/learn', icon: <BookOpen size={16} /> },
    { name: 'Roadmap', path: '/roadmap', icon: <Map size={16} /> },
    { name: 'Online Judges', path: '/online-judges', icon: <Trophy size={16} /> },
    { name: 'Leaderboard', path: '/leaderboard', icon: <Trophy size={16} /> },
    { name: 'Contest History', path: '/contest-history', icon: <Trophy size={16} /> },
    { name: 'Rating Analytics', path: '/analytics', icon: <Trophy size={16} /> },
    { name: 'Notifications', path: '/notifications', icon: <Bell size={16} /> },
    { name: 'Feedback', path: '/feedback', icon: <MessageCircle size={16} /> },
    { name: 'Register Contest', path: '/contests/register', icon: <Trophy size={16} /> },
    { name: 'Blitz', path: '/blitz', icon: <Swords size={16} /> },
    { name: 'Resources', path: '/resources', icon: <Globe size={16} /> },
    { name: 'Whiteboard', path: '/whiteboard', icon: <PenTool size={16} /> },
    { name: 'Gallery', path: '/gallery', icon: <Layers size={16} /> },
    { name: 'Motivation', path: '/motivation', icon: <Heart size={16} /> }
  ]

  const primaryMobileLinks = navLinks.slice(0, 3)
  const secondaryMobileLinks = navLinks.slice(3)
  const primaryDesktopLinks = navLinks.filter((link) => ['/', '/learn', '/roadmap', '/leaderboard'].includes(link.path))
  const secondaryDesktopLinks = navLinks.filter((link) => !primaryDesktopLinks.includes(link))

  return (
    <nav className="site-nav">
      <div className="container">
        <div className="site-nav-inner">
          <Link to="/" className="site-brand">
            <img src="/cpwing-logo.png" alt="CPWING" />
          </Link>

          <div className="desktop-nav">
            {primaryDesktopLinks.map((link) => {
              const isActive = location.pathname === link.path
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`nav-pill-link ${isActive ? 'is-active' : ''}`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="nav-pill-active-bg"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  )}
                  {link.icon}
                  {link.name}
                </Link>
              )
            })}

            <div className="desktop-more-menu">
              <button
                className="desktop-more-trigger"
                onClick={() => { setIsOpen((prev) => !prev); setChatOpen(false) }}
                aria-expanded={isOpen}
                type="button"
              >
                <Menu size={15} />
                More
                <ChevronDown size={14} style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }} />
              </button>
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    className="desktop-more-dropdown"
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                  >
                    {secondaryDesktopLinks.map((link) => (
                      <Link
                        className={`nav-link-with-badge ${location.pathname === link.path ? 'is-active' : ''}`}
                        key={link.path}
                        to={link.path}
                      >
                        {link.icon}
                        {link.name}
                        {link.path === '/notifications' && unreadMessageCount > 0 && (
                          <span className="chat-count">{unreadMessageCount}</span>
                        )}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <span className="nav-divider" aria-hidden="true" />

            <div className="account-menu">
              <Link
                to={user ? '/dashboard' : '/login'}
                aria-label={user ? 'Open dashboard' : 'Sign in'}
                title={user ? 'Dashboard' : 'Sign in'}
                className="nav-control-btn"
                style={{ color: location.pathname === '/dashboard' ? 'var(--accent-primary)' : undefined }}
              >
                {profile?.avatar_url ? <img className="account-avatar" src={profile.avatar_url} alt="" /> : <UserRound size={17} />}
              </Link>
              {user && (
                <div className="account-popover" role="status">
                  <p className="account-popover-label">STUDENT PROFILE</p>
                  <strong>{profile?.full_name || 'Profile not completed'}</strong>
                  <span>{profile?.student_id || user.email}</span>
                  {profile?.department && <span>{profile.department}{profile.batch ? ` · Batch ${profile.batch}` : ''}</span>}
                  {profile?.codeforces_handle && <span>CF: {profile.codeforces_handle}</span>}
                  {profile?.skills && <span>Skills: {profile.skills}</span>}
                  {profile?.interests && <span>Interests: {profile.interests}</span>}
                  {(profile?.github_url || profile?.linkedin_url) && (
                    <div className="account-socials">
                      {profile.github_url && <a href={profile.github_url} target="_blank" rel="noreferrer" aria-label="GitHub profile">GitHub <ExternalLink size={13} /></a>}
                      {profile.linkedin_url && <a href={profile.linkedin_url} target="_blank" rel="noreferrer" aria-label="LinkedIn profile">LinkedIn <ExternalLink size={13} /></a>}
                    </div>
                  )}
                  {latestRating && (
                    <div className="account-rating">
                      <span>Latest university rating</span>
                      <strong>{latestRating.rating} <em className={latestRating.rating_change >= 0 ? 'rating-positive' : 'rating-negative'}>{latestRating.rating_change >= 0 ? '+' : ''}{latestRating.rating_change}</em></strong>
                    </div>
                  )}
                </div>
              )}
            </div>

            {user && (
              <div className="chat-menu">
                <button className="nav-icon-button" type="button" onClick={toggleChat} aria-label="Open CPWING chat" title="CPWING chat">
                  <MessageCircle size={17} />
                  {unreadMessageCount > 0 && <span className="chat-count">{unreadMessageCount}</span>}
                </button>
                <AnimatePresence>
                  {chatOpen && (
                    <motion.div
                      className="chat-popover"
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                    >
                      <div className="chat-popover-header">
                        <strong>CPWING chat</strong>
                        <button type="button" onClick={() => setChatOpen(false)} aria-label="Close chat"><X size={16} /></button>
                      </div>
                      <div className="chat-popover-thread">
                        {chatMessages.length === 0 ? <p className="chat-empty">No messages yet.</p> : chatMessages.map((item) => (
                          <div className="chat-popover-message" key={item.id}>
                            <strong>{item.title}</strong>
                            <span>{item.message}</span>
                            <time>{new Date(item.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</time>
                          </div>
                        ))}
                      </div>
                      <Link className="chat-popover-footer" to="/notifications" onClick={() => setChatOpen(false)}>View all updates</Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            <button
              onClick={toggleTheme}
              className="nav-control-btn"
              type="button"
              aria-label="Toggle theme"
              title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            >
              <motion.span
                key={theme}
                initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                style={{ display: 'inline-flex' }}
              >
                {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              </motion.span>
            </button>
          </div>

          <div className="mobile-actions" style={{ alignItems: 'center', gap: '0.5rem' }}>
            <Link className="mobile-account-link" to={user ? '/dashboard' : '/login'} aria-label={user ? 'Open dashboard' : 'Sign in'} title={user ? 'Dashboard' : 'Sign in'}>
              {profile?.avatar_url ? <img className="account-avatar" src={profile.avatar_url} alt="" /> : <UserRound size={17} />}
            </Link>
            {user && (
              <div className="mobile-chat-menu">
                <button className="nav-icon-button mobile-chat-button" type="button" onClick={toggleChat} aria-label="Open CPWING chat" title="CPWING chat">
                  <MessageCircle size={17} />
                  {unreadMessageCount > 0 && <span className="chat-count">{unreadMessageCount}</span>}
                </button>
                {chatOpen && (
                  <div className="chat-popover mobile-chat-popover">
                    <div className="chat-popover-header">
                      <strong>CPWING chat</strong>
                      <button type="button" onClick={() => setChatOpen(false)} aria-label="Close chat"><X size={16} /></button>
                    </div>
                    <div className="chat-popover-thread">
                      {chatMessages.length === 0 ? <p className="chat-empty">No messages yet.</p> : chatMessages.map((item) => (
                        <div className="chat-popover-message" key={item.id}>
                          <strong>{item.title}</strong>
                          <span>{item.message}</span>
                          <time>{new Date(item.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</time>
                        </div>
                      ))}
                    </div>
                    <Link className="chat-popover-footer" to="/notifications" onClick={() => setChatOpen(false)}>View all updates</Link>
                  </div>
                )}
              </div>
            )}
            <button onClick={toggleTheme} className="nav-control-btn" type="button" aria-label="Toggle theme">
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
        </div>
      </div>

      <div className="mobile-quick-links">
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', overflowX: 'auto', paddingTop: '0.3rem', paddingBottom: '0.2rem' }}>
          {primaryMobileLinks.map((link) => {
            const isActive = location.pathname === link.path
            return (
              <Link
                key={link.path}
                to={link.path}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  whiteSpace: 'nowrap',
                  color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  background: isActive ? 'rgba(var(--accent-rgb), 0.14)' : 'var(--surface-card)',
                  border: `1px solid ${isActive ? 'rgba(var(--accent-rgb), 0.4)' : 'var(--glass-border)'}`,
                  borderRadius: '999px',
                  padding: '0.42rem 0.8rem',
                  fontSize: '0.84rem',
                  fontWeight: '600',
                  backdropFilter: 'blur(12px)'
                }}
              >
                {link.icon}
                {link.name}
              </Link>
            )
          })}

          <button
            className="mobile-more-menu"
            onClick={() => setIsOpen((prev) => !prev)}
            style={{
              background: 'var(--surface-card)',
              border: '1px solid var(--glass-border-strong)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'inline-flex',
              whiteSpace: 'nowrap',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.42rem 0.82rem',
              borderRadius: '999px',
              fontSize: '0.84rem',
              fontWeight: '600',
              backdropFilter: 'blur(12px)'
            }}
            aria-label="Show more menu"
            type="button"
          >
            {isOpen ? <X size={15} /> : <Menu size={15} />} More
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="mobile-drawer mobile-more-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', padding: '0.6rem', gap: '0.15rem' }}>
              {secondaryMobileLinks.map((link) => {
                const isActive = location.pathname === link.path
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      background: isActive ? 'rgba(var(--accent-rgb), 0.1)' : 'transparent',
                      fontWeight: isActive ? '600' : '500',
                      padding: '0.7rem 0.85rem',
                      borderRadius: '10px',
                      fontSize: '0.92rem'
                    }}
                  >
                    {link.icon}
                    {link.name}
                    {link.path === '/notifications' && unreadMessageCount > 0 && (
                      <span className="chat-count" style={{ position: 'static', marginLeft: 'auto' }}>{unreadMessageCount}</span>
                    )}
                  </Link>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}

const WelcomePopup = () => {
  const { welcomeUser, dismissWelcome } = useAuth()

  if (!welcomeUser) return null

  const fullName = welcomeUser.user_metadata?.full_name
  const firstName = typeof fullName === 'string' ? fullName.trim().split(/\s+/)[0] : ''

  return (
    <motion.div
      className="welcome-popup"
      role="status"
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
    >
      <button className="welcome-popup-close" type="button" onClick={dismissWelcome} aria-label="Dismiss welcome message">
        <X size={16} />
      </button>
      <span className="welcome-popup-eyebrow">WELCOME TO CPWING</span>
      <h2>{firstName ? `Welcome, ${firstName}!` : 'Welcome back!'}</h2>
      <p>Great to have you here. Ready to solve something new?</p>
    </motion.div>
  )
}

const ScrollToTop = () => {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname])

  return null
}

const Footer = () => (
  <footer className="site-footer">
    <div className="container site-footer-inner">
      <p style={{ color: 'var(--text-primary)', fontWeight: 500 }}>© {new Date().getFullYear()} Premier University Computer Club - Competitive Programming Wing.</p>
      <p style={{ fontSize: '0.9rem' }}>Empowering students to solve the unsolvable.</p>
      <p className="site-footer-brand">CP wing</p>
    </div>
  </footer>
)

function App() {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme) return savedTheme
    localStorage.setItem('theme', 'dark')
    return 'dark'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))

  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <ClickSparkles />
        <WelcomePopup />
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar theme={theme} toggleTheme={toggleTheme} />
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/notices" element={<NoticeBoard />} />
              <Route path="/team-achievements" element={<TeamAchievements />} />
              <Route path="/roadmap" element={<Roadmap />} />
              <Route path="/learn" element={<Learn />} />
              <Route path="/whiteboard" element={<Whiteboard />} />
              <Route path="/online-judges" element={<OnlineJudges />} />
              <Route path="/contests" element={<Contests />} />
              <Route path="/level0" element={<Level0 />} />
              <Route path="/level1" element={<Level1 />} />
              <Route path="/blitz" element={<Blitz />} />
              <Route path="/resources" element={<Resources />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/motivation" element={<Motivation />} />
              <Route path="/roadmap/:phaseId" element={<RoadmapDetail />} />
              <Route path="/topic/:topicId" element={<TopicDetail />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/login" element={<Login />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/contest-history" element={<ContestHistory />} />
                <Route path="/analytics" element={<RatingAnalytics />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/feedback" element={<Feedback />} />
                <Route path="/contests/register" element={<ContestRegistration />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/registrations" element={<AdminRegistrations />} />
                <Route path="/admin/contest" element={<AdminContest />} />
                <Route path="/admin/messages" element={<AdminMessages />} />
                <Route path="/admin/notices" element={<AdminNotices />} />
                <Route path="/admin/gallery" element={<AdminGallery />} />
                <Route path="/admin/team-achievements" element={<AdminTeamAchievements />} />
                <Route path="/admin/feedback" element={<AdminFeedback />} />
              </Route>
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App
