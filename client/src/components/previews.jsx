export function BioPreview({ c }) {
  return (
    <div className="bio-preview">
      <div className="bio-avatar" style={{ background: c.color || '#e5322d' }}>
        {c.avatar ? <img src={c.avatar} alt="" /> : (c.name || 'N')[0]}
      </div>
      <h3>{c.name || 'Your Name'}</h3>
      <p>{c.bio || 'Your bio goes here.'}</p>
      <div className="bio-links">
        {(c.links || [])
          .filter((l) => l.url)
          .map((l, i) => (
            <a
              key={i}
              href={l.url}
              target="_blank"
              rel="noreferrer"
              style={{ background: c.color || '#e5322d' }}
            >
              {l.label || l.url}
            </a>
          ))}
      </div>
    </div>
  );
}

export function PortfolioPreview({ c }) {
  const cls = c.template === 'dark' ? 'pf dark' : c.template === 'bold' ? 'pf bold' : 'pf';
  return (
    <div className={cls}>
      <h2>{c.name || 'Your Name'}</h2>
      <p className="pf-role">{c.role || 'Your Role'}</p>
      {c.about && <p>{c.about}</p>}
      {c.skills && (
        <p className="pf-skills">
          {c.skills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .map((s, i) => (
              <span key={i}>{s}</span>
            ))}
        </p>
      )}
      <div className="pf-projects">
        {(c.projects || [])
          .filter((p) => p.title || p.desc)
          .map((p, i) => (
            <div className="pf-project" key={i}>
              <h4>{p.title || 'Project'}</h4>
              <p>{p.desc}</p>
              {p.link && (
                <a href={p.link} target="_blank" rel="noreferrer">
                  {p.link}
                </a>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}

export function DatingCard({ c }) {
  return (
    <div className="dating-card">
      <div className="dating-photo" style={{ background: c.color || '#fce7f3' }}>
        {c.photo ? <img src={c.photo} alt="" /> : <span>{(c.name || 'N')[0]}</span>}
      </div>
      <div className="dating-body">
        <h4>
          {c.name || 'Name'}
          {c.age ? `, ${c.age}` : ''}
        </h4>
        {c.location && <small>{c.location}</small>}
        <p>{c.bio}</p>
        <div className="dating-tags">
          {(c.interests || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .map((s, i) => (
              <span key={i}>{s}</span>
            ))}
        </div>
      </div>
    </div>
  );
}