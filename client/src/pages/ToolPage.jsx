import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CATEGORIES, TOOLS } from '../data/tools.js';
import { TOOL_COMPONENTS } from '../tools/index.js';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ToolPage() {
  const { slug } = useParams();
  const tool = TOOLS.find((t) => t.slug === slug);
  const { user } = useAuth();
  const [fav, setFav] = useState(false);

  useEffect(() => {
    if (tool) document.title = `${tool.name} — NonaFile`;
    if (tool && user) {
      api('/history', { method: 'POST', body: { slug } }).catch(() => {});
      api('/favorites')
        .then((list) => setFav(list.includes(slug)))
        .catch(() => {});
    }
  }, [slug, user, tool]);

  if (!tool) {
    return (
      <div className="container">
        <div className="empty" style={{ marginTop: 40 }}>
          Tool not found. <Link to="/">Back to all tools</Link>
        </div>
      </div>
    );
  }

  const Comp = TOOL_COMPONENTS[tool.slug];
  const c = CATEGORIES[tool.category];

  const toggle = async () => {
    if (!user) return;
    try {
      await api('/favorites/' + slug, { method: fav ? 'DELETE' : 'POST' });
      setFav(!fav);
    } catch {}
  };

  return (
    <div className="container tool-page">
      <nav className="crumbs">
        <Link to="/">All tools</Link>
        <span>/</span>
        <Link to={`/?cat=${tool.category}`}>{c.label}</Link>
        <span>/</span>
        <span>{tool.name}</span>
      </nav>

      <div className="tool-head">
        <span className="cat-chip" style={{ background: c.bg, color: c.fg }}>
          {c.icon} {c.label}
        </span>
        <h1>{tool.name}</h1>
        <p>{tool.desc}</p>
        {user && (
          <button className="btn" onClick={toggle}>
            {fav ? '★ Saved' : '☆ Save tool'}
          </button>
        )}
      </div>

      {Comp ? <Comp /> : <div className="card">This tool is not available yet.</div>}
    </div>
  );
}