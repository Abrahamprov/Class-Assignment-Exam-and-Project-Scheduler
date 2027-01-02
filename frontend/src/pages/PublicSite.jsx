import { useEffect, useState } from 'react'
import Brand from '../components/Brand'
import ThemeToggle from '../components/ThemeToggle'
import './PublicSite.css'

const features = [
  { icon: '▦', title: 'Class timetable', text: 'Check your weekly classes, times and locations.' },
  { icon: '◷', title: 'Examinations', text: 'Find exam schedules and the details you need.' },
  { icon: '✓', title: 'Assignments', text: 'Track coursework and upcoming deadlines.' },
  { icon: '◇', title: 'Projects', text: 'Keep project tasks and group work organized.' },
]

const week = [
  { day: 'Mon', date: '12', items: [['08:30', '10:00', 'Software Engineering', 'CS 204 · Lab 2'], ['11:00', '12:30', 'Database Systems', 'CS 204 · Room B14'], ['14:00', '15:30', 'Academic writing', 'ENG 102 · Room A03']] },
  { day: 'Tue', date: '13', items: [['09:00', '10:30', 'Computer Networks', 'CS 206 · Lab 1'], ['12:30', '14:00', 'Web Development', 'CS 204 · Lab 3']] },
  { day: 'Wed', date: '14', items: [['08:30', '10:00', 'Database Systems', 'CS 204 · Room B14'], ['13:00', '14:30', 'Software Engineering', 'CS 204 · Room C08']] },
  { day: 'Thu', date: '15', items: [['10:00', '11:30', 'Computer Networks', 'CS 206 · Lab 1'], ['14:00', '15:30', 'Web Development', 'CS 204 · Lab 3']] },
  { day: 'Fri', date: '16', items: [['09:00', '10:30', 'Academic writing', 'ENG 102 · Room A03']] },
  { day: 'Sat', date: '17', items: [['10:00', '11:30', 'Project studio', 'Innovation Hub']] },
]

const activities = [
  { type: 'EXAM', title: 'Database Systems', date: '18 Mar · 09:00', detail: 'Examination date and time' },
  { type: 'ASSIGNMENT', title: 'Software Engineering', date: '20 Mar · 23:59', detail: 'Coursework deadline' },
  { type: 'PROJECT', title: 'Web Development', date: '24 Mar · 17:00', detail: 'Project task deadline' },
  { type: 'CLASS', title: 'Computer Programming', date: '25 Mar · 08:30', detail: 'Scheduled class' },
]

const navigationItems = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#features', label: 'Academic tools' },
  { href: '#schedule-preview', label: 'Sample timetable' },
  { href: '#contact', label: 'Support' },
]

const navigationSections = [
  { id: 'home', href: '#home' },
  { id: 'features', href: '#features' },
  { id: 'schedule-preview', href: '#schedule-preview' },
  { id: 'activities', href: '#features' },
  { id: 'about', href: '#about' },
  { id: 'contact', href: '#contact' },
]

export default function PublicSite({ error }) {
  const [activeDay, setActiveDay] = useState(0)
  const [expanded, setExpanded] = useState(0)
  const [activeNav, setActiveNav] = useState(() => (
    navigationItems.some((item) => item.href === window.location.hash)
      ? window.location.hash
      : '#home'
  ))

  useEffect(() => {
    function updateActiveSection() {
      const atPageBottom = window.scrollY + window.innerHeight
        >= document.documentElement.scrollHeight - 1
      const currentSection = atPageBottom
        ? navigationSections[navigationSections.length - 1]
        : navigationSections.reduce((current, section) => {
          const element = document.getElementById(section.id)
          if (element && element.getBoundingClientRect().top <= window.innerHeight * 0.3) {
            return section
          }
          return current
        }, navigationSections[0])
      setActiveNav(currentSection.href)
    }

    function updateActiveHash() {
      if (navigationItems.some((item) => item.href === window.location.hash)) {
        setActiveNav(window.location.hash)
      }
    }

    window.addEventListener('scroll', updateActiveSection, { passive: true })
    window.addEventListener('hashchange', updateActiveHash)
    return () => {
      window.removeEventListener('scroll', updateActiveSection)
      window.removeEventListener('hashchange', updateActiveHash)
    }
  }, [])

  return (
    <div className="public-site">
      <header className="public-header">
        <Brand href="#home" />
        <nav className="public-nav">
          {navigationItems.map((item) => (
            <a
              key={item.href}
              className={activeNav === item.href ? 'active' : undefined}
              href={item.href}
              aria-current={activeNav === item.href ? 'page' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="public-actions">
          <a className="button button-primary button-small" href="#login">Sign in</a>
          <button className="mobile-menu icon-button" aria-label="Open menu" onClick={(e) => e.currentTarget.nextElementSibling.classList.toggle('mobile-nav-open')}>☰</button>
          <div className="mobile-nav">
            {navigationItems.slice(1).map((item) => (
              <a key={item.href} href={item.href}>{item.label}</a>
            ))}
            <a href="#login">Sign in</a>
          </div>
          <ThemeToggle />
        </div>
      </header>
      {error && <div className="public-error" role="alert">{error}</div>}
      <section className="hero" id="home">
        <img className="hero-background" src="/images/amu-campus-gateway.jpg" alt="" />
        <div className="hero-shade" />
        <div className="hero-inner">
          <span className="eyebrow hero-eyebrow">Arba Minch University · Software Engineering and Computing</span>
          <h1>Your academic schedule,<br />all in one place.</h1>
          <p>Students and staff can check classes, exams, assignments and projects in one place.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#login">Sign in with your university account <span>→</span></a>
            <a className="button button-outline-light" href="#schedule-preview">View sample timetable</a>
          </div>
          <div className="hero-note"><span className="hero-note-dot" /> Accounts are provided by the department</div>
        </div>
      </section>
      <section className="features-section section-wrap" id="features">
        <div className="section-heading">
          <span className="eyebrow">Academic scheduling</span>
          <h2>Everything you need<br />to stay organized.</h2>
          <p>One place for the schedules and coursework that matter to your account.</p>
        </div>
        <div className="feature-grid">
          {features.map((feature, index) => (
            <article className="feature-item" key={feature.title}>
              <span className="feature-icon">{feature.icon}</span>
              <span className="feature-number">0{index + 1}</span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="preview-section section-wrap" id="schedule-preview">
        <div className="preview-heading">
          <div>
            <span className="eyebrow">Sample timetable</span>
            <h2>Weekly class schedule</h2>
            <p>See how class times and locations are organized by day.</p>
          </div>
          <span className="sample-tag">Example data</span>
        </div>
        <div className="schedule-preview">
          <div className="day-tabs" aria-label="Sample timetable days">
            {week.map((day, index) => (
              <button
                type="button"
                aria-pressed={activeDay === index}
                key={day.day}
                className={activeDay === index ? 'day-tab active' : 'day-tab'}
                onClick={() => { setActiveDay(index); setExpanded(0) }}
              >
                <span>{day.day}</span>
                <b>{day.date}</b>
              </button>
            ))}
          </div>
          <div className="timeline-list">
            {week[activeDay].items.map((item, index) => (
              <button
                type="button"
                className={`timeline-row ${expanded === index ? 'expanded' : ''}`}
                key={item[0]}
                aria-expanded={expanded === index}
                onClick={() => setExpanded(expanded === index ? -1 : index)}
              >
                <span className="timeline-time">
                  {item[0]}
                  <small className="timeline-end">{item[1]}</small>
                </span>
                <span className="timeline-marker" />
                <span className="timeline-content">
                  <strong>
                    {item[2]}
                    <span className="chevron">{expanded === index ? '⌃' : '⌄'}</span>
                  </strong>
                  {expanded === index && (
                    <small>{item[3]} <span className="preview-kind">Class</span></small>
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="activities-section" id="activities">
        <div className="activities-inner">
          <div className="activities-title">
            <span className="eyebrow">Schedule information</span>
            <h2>Upcoming academic items</h2>
            <p>A preview of the events and deadlines available after sign-in.</p>
          </div>
          <div className="activity-grid">
            {activities.map((item) => (
              <article className="activity-card" key={item.title}>
                <div className="activity-card-head">
                  <span className="activity-symbol">
                    {item.type === 'EXAM' ? '◷' : item.type === 'ASSIGNMENT' ? '✓' : item.type === 'PROJECT' ? '◇' : '▦'}
                  </span>
                  <span className="activity-arrow">↗</span>
                </div>
                <span className="activity-type">{item.type}</span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
                <span className="activity-date">{item.date}</span>
              </article>
            ))}
          </div>
          <p className="demo-note">Example data only. Your schedule is specific to your account.</p>
        </div>
      </section>
      <section className="platform-section section-wrap" id="about">
        <div className="platform-visual">
          <img className="study-photo study-photo-library" src="/images/study-library-sourmarb.jpg" alt="" />
          <img className="study-photo study-photo-desk" src="/images/study-desk-yen-vu.jpg" alt="" />
          <div className="mock-window">
            <div className="mock-top"><span /><span /><span /><b>AMU Academic Scheduler</b></div>
            <div className="mock-body">
              <aside aria-hidden="true"><i /><i /><i /><i /></aside>
              <div className="mock-main">
                <span className="mock-kicker">MONDAY · SAMPLE DAY</span>
                <b>Today’s schedule</b>
                <div className="mock-event">
                  <span>08:30</span><i />
                  <strong>Software Engineering<small>CS 204 · Lab 2</small></strong>
                </div>
                <div className="mock-event">
                  <span>11:00</span><i />
                  <strong>Database Systems<small>CS 204 · Room B14</small></strong>
                </div>
                <div className="mock-event">
                  <span>14:00</span><i />
                  <strong>Academic writing<small>ENG 102 · Room A03</small></strong>
                </div>
              </div>
            </div>
          </div>
          <span className="visual-caption">Illustrative interface preview</span>
        </div>
        <div className="platform-copy">
          <span className="eyebrow">About the scheduler</span>
          <h2>Plan your academic day with clarity.</h2>
          <p>Students and staff can find the academic information relevant to their role in one place.</p>
          <ul>
            <li><span>✓</span>Weekly classes and locations</li>
            <li><span>✓</span>Examination schedules</li>
            <li><span>✓</span>Assignment and project deadlines</li>
            <li><span>✓</span>Updates from your department</li>
          </ul>
          <a className="button button-cyan" href="#login">Sign in to your account <span>→</span></a>
        </div>
      </section>
      <section className="cta-band">
        <div>
          <span className="eyebrow">For students and staff</span>
          <h2>Ready to check your schedule?</h2>
          <p>Sign in with the account provided by your department.</p>
        </div>
        <a className="button button-white" href="#login">Sign in <span>→</span></a>
      </section>
      <footer className="public-footer" id="contact">
        <div className="footer-main">
          <Brand className="brand-footer" href="#home" />
          <p className="footer-summary">
            Academic scheduling for Software Engineering and Computing at Arba Minch University.
          </p>
          <a className="footer-sign-in" href="#login">Student and staff sign in <span>→</span></a>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} AMU Academic Scheduler</span>
          <span>For account support, contact your department.</span>
        </div>
      </footer>
    </div>
  )
}
