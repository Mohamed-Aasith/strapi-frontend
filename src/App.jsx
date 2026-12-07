import { useEffect, useMemo, useState } from 'react'
import { fetchBlogs } from './api.js'
import './App.css'

function getInitials(name) {
  return (name || 'Student')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

function formatDate(value) {
  if (!value) return 'Recently added'

  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Recently added'
    : new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(date)
}

function App() {
  const [blogs, setBlogs] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadBlogs() {
      setLoading(true)
      setError('')

      try {
        const data = await fetchBlogs({ signal: controller.signal })
        setBlogs(data)
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadBlogs()
    return () => controller.abort()
  }, [retry])

  const filteredBlogs = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    if (!term) return blogs

    return blogs.filter((blog) =>
      `${blog.Student_Name || ''} ${blog.Course || ''}`
        .toLocaleLowerCase()
        .includes(term),
    )
  }, [blogs, search])

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Campus Notes home">
          <span className="brand-mark" aria-hidden="true">
            cn
          </span>
          <span className="brand-name">Campus<span>Notes</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-link" href="#students">Student directory</a>
          <span className="cms-status">
            <span className={`status-dot${error ? ' status-dot-error' : ''}`} />
            {error ? 'CMS unavailable' : 'Powered by Strapi'}
          </span>
        </nav>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span /> Learn, share, grow</p>
            <h1 id="hero-title">
              Every learner has
              <br />
              a <span>story to share.</span>
            </h1>
            <p className="hero-description">
              Meet the students in our community and discover what they are
              studying.
            </p>
            <a className="hero-cta" href="#students">
              Explore the community <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="art-card art-card-main">
              <span className="art-spark">✳</span>
              <span className="art-lines" />
              <span className="art-lines art-lines-short" />
            </div>
            <div className="art-card art-card-float">
              <span className="art-avatar">✦</span>
              <span className="art-lines art-lines-short" />
            </div>
            <span className="art-dot art-dot-one" />
            <span className="art-dot art-dot-two" />
          </div>
          <div className="hero-index" aria-hidden="true">01 / COMMUNITY</div>
        </section>

        <section className="directory" id="students" aria-labelledby="directory-title">
          <div className="directory-heading">
            <div>
              <p className="section-kicker">The people behind the progress</p>
              <h2 id="directory-title">Meet our learners</h2>
            </div>
            <p className="directory-note">
              Real students. Real ambitions.
              <br />
              Connected through learning.
            </p>
          </div>

          <div className="directory-tools">
            <label className="search-box">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4.5 4.5" />
              </svg>
              <input
                type="search"
                placeholder="Search students or courses"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search students or courses"
              />
            </label>
            {!loading && !error && (
              <p className="result-count">
                {filteredBlogs.length}{' '}
                {filteredBlogs.length === 1 ? 'student' : 'students'}
              </p>
            )}
          </div>

          <div className="student-grid" aria-live="polite" aria-busy={loading}>
            {loading &&
              Array.from({ length: 3 }, (_, index) => (
                <div className="student-card skeleton-card" key={index}>
                  <span className="skeleton skeleton-avatar" />
                  <span className="skeleton skeleton-line" />
                  <span className="skeleton skeleton-line skeleton-line-short" />
                </div>
              ))}

            {!loading && error && (
              <div className="state-card error-card" role="alert">
                <span className="state-icon" aria-hidden="true">!</span>
                <div>
                  <h3>We couldn’t load the directory</h3>
                  <p>{error}</p>
                  <p className="state-help">
                    Check that Strapi is running and the Blog API is available.
                  </p>
                </div>
                <button
                  className="retry-button"
                  type="button"
                  onClick={() => setRetry((value) => value + 1)}
                >
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && filteredBlogs.length === 0 && (
              <div className="state-card empty-card">
                <span className="empty-spark" aria-hidden="true">✳</span>
                <h3>{search ? 'No matching students' : 'Your community starts here'}</h3>
                <p>
                  {search
                    ? 'Try another student name or course.'
                    : 'Published Blog entries from Strapi will appear here.'}
                </p>
              </div>
            )}

            {!loading &&
              !error &&
              filteredBlogs.map((blog, index) => (
                <article
                  className="student-card"
                  key={blog.documentId ?? blog.id}
                >
                  <div className={`student-avatar avatar-${index % 4}`}>
                    {getInitials(blog.Student_Name)}
                  </div>
                  <div className="student-info">
                    <p className="student-label">Community member</p>
                    <h3>{blog.Student_Name || 'Student name not provided'}</h3>
                    <p className="course-name">
                      <span className="course-icon" aria-hidden="true">↗</span>
                      {blog.Course || 'Course not specified'}
                    </p>
                  </div>
                  <div className="student-card-footer">
                    <span>Joined the community</span>
                    <time dateTime={blog.publishedAt || undefined}>
                      {formatDate(blog.publishedAt)}
                    </time>
                  </div>
                </article>
              ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#" aria-label="Campus Notes home">
          <span className="brand-mark" aria-hidden="true">cn</span>
          <span className="brand-name">Campus<span>Notes</span></span>
        </a>
        <p>A learning community, growing together.</p>
        <span className="footer-credit">React + Strapi</span>
      </footer>
    </div>
  )
}

export default App
