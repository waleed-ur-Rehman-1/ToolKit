import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { DatingCard } from '../components/previews.jsx';

export default function Board() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api('/pages?type=dating')
      .then(setItems)
      .catch(() => {});
  }, []);

  return (
    <div className="container" style={{ padding: '40px 22px 64px' }}>
      <h1 className="tool-title">NonaDate Discovery Board</h1>
      <p className="muted">Public dating profiles created with NonaDate Profile Creator.</p>
      {items.length === 0 ? (
        <div className="empty" style={{ marginTop: 20 }}>No profiles published yet.</div>
      ) : (
        <div className="board-grid">
          {items.map((p) => (
            <div key={p.slug}>
              <DatingCard c={p.content} />
              <a className="muted" href={`/p/${p.slug}`} style={{ display: 'inline-block', marginTop: 8 }}>
                Open profile →
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}