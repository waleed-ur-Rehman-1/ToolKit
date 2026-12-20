import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { BioLinkGenerator, PortfolioBuilder } from '../tools/creatorTools.jsx';

export default function PageEdit() {
  const { slug } = useParams();
  const [sp] = useSearchParams();
  const token = sp.get('token');
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/pages/' + slug)
      .then(setData)
      .catch((e) => setErr(e.message));
  }, [slug]);

  if (err) return <div className="container"><div className="empty" style={{ marginTop: 40 }}>{err}</div></div>;
  if (!data) return <div className="container"><p className="muted" style={{ padding: 40 }}>Loading…</p></div>;

  const edit = { slug, token, initial: data.content };

  return (
    <div className="container tool-page">
      <h1 className="tool-title">Edit page</h1>
      {data.type === 'portfolio' && <PortfolioBuilder edit={edit} />}
      {data.type === 'bio' && <BioLinkGenerator edit={edit} />}
      {data.type !== 'portfolio' && data.type !== 'bio' && (
        <div className="empty">This page type cannot be edited here.</div>
      )}
    </div>
  );
}