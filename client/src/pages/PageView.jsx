import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import { BioPreview, DatingCard, PortfolioPreview } from '../components/previews.jsx';

export default function PageView() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/pages/' + slug)
      .then(setData)
      .catch((e) => setErr(e.message));
  }, [slug]);

  if (err) return <div className="container"><div className="empty" style={{ marginTop: 40 }}>{err}</div></div>;
  if (!data) return <div className="container"><p className="muted" style={{ padding: 40 }}>Loading…</p></div>;

  return (
    <div className="container page-view">
      {data.type === 'portfolio' && <PortfolioPreview c={data.content} />}
      {data.type === 'bio' && <BioPreview c={data.content} />}
      {data.type === 'dating' && <DatingCard c={data.content} />}
    </div>
  );
}