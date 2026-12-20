import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CATEGORIES, TOOLS } from '../data/tools.js';

const FEATURED = TOOLS.filter((t) => t.badge);

function ToolCard({ tool }) {
  const c = CATEGORIES[tool.category];
  return (
    <Link to={`/tool/${tool.slug}`} className="tool-card">
      {tool.badge && <span className="tool-badge">{tool.badge}</span>}
      <div className="tool-icon" style={{ background: c.bg, color: c.fg }}>
        {c.icon}
      </div>
      <div className="tool-name">{tool.name}</div>
      <div className="tool-desc">{tool.desc}</div>
      <div className="tool-open">
        Open tool <span>→</span>
      </div>
    </Link>
  );
}

export default function Home() {
  const location = useLocation();
  const [cat, setCat] = useState(
    () => new URLSearchParams(window.location.search).get('cat') || 'all'
  );
  const [q, setQ] = useState('');

  useEffect(() => {
    const c = new URLSearchParams(location.search).get('cat');
    if (c && (c === 'all' || c === 'featured' || CATEGORIES[c])) setCat(c);
    else if (!c) setCat('all');
  }, [location.search]);

  const query = q.trim().toLowerCase();

  const searched = useMemo(() => {
    if (!query) return null;
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(query) ||
        t.desc.toLowerCase().includes(query) ||
        t.slug.includes(query) ||
        CATEGORIES[t.category].label.toLowerCase().includes(query)
    );
  }, [query]);

  const pills = ['all', 'featured', ...Object.keys(CATEGORIES)];

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Every tool you need in one place</h1>
          <p className="hero-sub">
            Every tool you need to work with PDFs, images, text, code and data — at your fingertips.
            All are 100% FREE and easy to use. No signup, no uploads: most tools run entirely in your browser.
          </p>

          <div className="hero-search">
            <span className="hero-search-icon">🔍</span>
            <input
              className="hero-search-input"
              type="search"
              placeholder="Search 115 tools… e.g. compress PDF, word counter, EMI calculator"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className="pills">
            {pills.map((p) => (
              <button
                key={p}
                className={`pill ${cat === p && !query ? 'active' : ''}`}
                onClick={() => {
                  setQ('');
                  setCat(p);
                }}
              >
                {p === 'all' ? 'All' : p === 'featured' ? 'Featured' : CATEGORIES[p].label}
              </button>
            ))}
          </div>

          <div className="trust">
            <span>✓ {TOOLS.length} tools</span>
            <span>✓ 100% browser-based</span>
            <span>✓ No signup required</span>
          </div>
        </div>
      </section>

      <div id="tools" className="container">
        {query ? (
          <section className="section">
            <div className="section-head">
              <h2>Search results for “{q}”</h2>
              <span className="muted">{searched.length} tools</span>
            </div>
            {searched.length ? (
              <div className="grid">
                {searched.map((t) => (
                  <ToolCard key={t.slug} tool={t} />
                ))}
              </div>
            ) : (
              <div className="empty">No tools match your search.</div>
            )}
          </section>
        ) : cat === 'all' ? (
          <>
            <section className="section">
              <div className="section-head">
                <div>
                  <h2>Featured tools</h2>
                  <p className="section-sub">Top privacy-first utilities ready to launch directly in your browser.</p>
                </div>
                <span className="muted">{FEATURED.length} tools</span>
              </div>
              <div className="grid">
                {FEATURED.map((t) => (
                  <ToolCard key={t.slug} tool={t} />
                ))}
              </div>
            </section>

            {Object.entries(CATEGORIES).map(([key, c]) => {
              const list = TOOLS.filter((t) => t.category === key);
              return (
                <section className="section" key={key}>
                  <div className="section-head">
                    <div className="cat-head">
                      <span className="cat-head-icon" style={{ background: c.bg, color: c.fg }}>
                        {c.icon}
                      </span>
                      <h2>{c.label}</h2>
                    </div>
                    <span className="muted">{list.length} tools</span>
                  </div>
                  <div className="grid">
                    {list.map((t) => (
                      <ToolCard key={t.slug} tool={t} />
                    ))}
                  </div>
                </section>
              );
            })}
          </>
        ) : cat === 'featured' ? (
          <section className="section">
            <div className="section-head">
              <h2>Featured tools</h2>
              <span className="muted">{FEATURED.length} tools</span>
            </div>
            <div className="grid">
              {FEATURED.map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
            </div>
          </section>
        ) : (
          <section className="section">
            <div className="section-head">
              <div className="cat-head">
                <span
                  className="cat-head-icon"
                  style={{ background: CATEGORIES[cat].bg, color: CATEGORIES[cat].fg }}
                >
                  {CATEGORIES[cat].icon}
                </span>
                <h2>{CATEGORIES[cat].label}</h2>
              </div>
              <span className="muted">{TOOLS.filter((t) => t.category === cat).length} tools</span>
            </div>
            <div className="grid">
              {TOOLS.filter((t) => t.category === cat).map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
            </div>
          </section>
        )}
      </div>

      <section className="section" id="faq">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Common questions</h2>
              <p className="section-sub">Everything you need to know about NonaFile.</p>
            </div>
          </div>
          <div className="faq-list">
            <details open>
              <summary>Are NonaFile tools completely free?</summary>
              <p>
                Yes. All {TOOLS.length} utilities are free to use without subscriptions, paywalls, or usage
                limits.
              </p>
            </details>
            <details>
              <summary>Do you store my uploaded files?</summary>
              <p>
                No. Most tools run 100% locally in your browser using modern Web APIs, so your files are never
                uploaded to a server.
              </p>
            </details>
            <details>
              <summary>Can I use NonaFile on mobile?</summary>
              <p>
                Yes. Every tool and directory page is designed for both desktop and mobile screens, with full
                touch support.
              </p>
            </details>
            <details>
              <summary>How do I install NonaFile as an app?</summary>
              <p>
                Click the “Install App” button in the header when supported by your browser, or use your
                browser’s “Add to Home Screen” option.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section className="section" id="about">
        <div className="container about-grid">
          <div>
            <h2>A focused toolkit for creators & developers</h2>
            <p>
              NonaFile brings together essential PDF, image, text, calculation, and developer utilities in one
              clean, fast, and privacy-respecting workspace.
            </p>
            <p>
              Most tools run locally in your browser using canvas, PDF and OCR APIs — your files stay on your
              device. Optional account features (favorites, history, publishable pages) are powered by a small
              MERN backend.
            </p>
          </div>
          <div className="about-features">
            <div className="about-feature">
              <strong>🔒 Privacy-first</strong>
              <span>Files are processed locally. No uploads, no tracking of your documents.</span>
            </div>
            <div className="about-feature">
              <strong>⚡ Instant</strong>
              <span>No signup required. Open a tool and get results in seconds.</span>
            </div>
            <div className="about-feature">
              <strong>🧰 {TOOLS.length} tools</strong>
              <span>PDF, images, text, AI, SEO, calculators, education, career and more.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="contact">
        <div className="container">
          <div className="contact-card">
            <h2>Questions or Feedback?</h2>
            <p>Have a tool suggestion or found an issue? Reach out directly.</p>
            <a className="btn btn-primary" href="mailto:uiuja62@gmail.com">
              uiuja62@gmail.com
            </a>
          </div>
        </div>
      </section>
    </>
  );
}