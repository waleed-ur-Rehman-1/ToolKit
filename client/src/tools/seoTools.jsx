import { useState } from 'react';
import { Panel, Result, CopyButton, Field } from '../components/ui.jsx';
import { api } from '../api.js';

export function MetaTagGenerator() {
  const [title, setTitle] = useState('My Page Title');
  const [desc, setDesc] = useState('A short description of my page.');
  const [url, setUrl] = useState('https://example.com');
  const html = `<title>${title}</title>\n<meta name="description" content="${desc}">\n<link rel="canonical" href="${url}">\n<meta property="og:title" content="${title}">\n<meta property="og:description" content="${desc}">\n<meta property="og:url" content="${url}">`;
  return (
    <Panel>
      <Field label="Title"><input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field label="Description"><input value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
      <Field label="URL"><input value={url} onChange={(e) => setUrl(e.target.value)} /></Field>
      <div className="row"><CopyButton text={html} /></div>
      <Result>{html}</Result>
    </Panel>
  );
}

export function MetaDescription() {
  const [kw, setKw] = useState('free online tools');
  const [len, setLen] = useState(155);
  const out = `Discover ${kw} — fast, free and no signup required. Try our browser-based tools and get results instantly.`;
  return (
    <Panel>
      <div className="grid-2">
        <Field label="Main keyword"><input value={kw} onChange={(e) => setKw(e.target.value)} /></Field>
        <Field label="Target length"><input type="number" value={len} onChange={(e) => setLen(Number(e.target.value))} /></Field>
      </div>
      <div className="row"><CopyButton text={out} /></div>
      <Result>{out + `\n\nLength: ${out.length} / ${len}`}</Result>
    </Panel>
  );
}

export function SitemapGenerator() {
  const [urls, setUrls] = useState('https://example.com/\nhttps://example.com/about');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .split('\n')
    .filter(Boolean)
    .map((u) => `  <url><loc>${u.trim()}</loc></url>`)
    .join('\n')}\n</urlset>`;
  return (
    <Panel>
      <Field label="URLs (one per line)">
        <textarea className="ta" rows={6} value={urls} onChange={(e) => setUrls(e.target.value)} />
      </Field>
      <div className="row"><CopyButton text={xml} /></div>
      <Result>{xml}</Result>
    </Panel>
  );
}

export function RobotsGenerator() {
  const [allow, setAllow] = useState('/');
  const [disallow, setDisallow] = useState('/admin\n/private');
  const [sitemap, setSitemap] = useState('https://example.com/sitemap.xml');
  const txt = `User-agent: *\nAllow: ${allow}\nDisallow: ${disallow
    .split('\n')
    .filter(Boolean)
    .join('\nDisallow: ')}\n\nSitemap: ${sitemap}`;
  return (
    <Panel>
      <Field label="Allow"><input value={allow} onChange={(e) => setAllow(e.target.value)} /></Field>
      <Field label="Disallow (one per line)">
        <textarea className="ta" rows={4} value={disallow} onChange={(e) => setDisallow(e.target.value)} />
      </Field>
      <Field label="Sitemap URL"><input value={sitemap} onChange={(e) => setSitemap(e.target.value)} /></Field>
      <div className="row"><CopyButton text={txt} /></div>
      <Result>{txt}</Result>
    </Panel>
  );
}

export function SchemaGenerator() {
  const [type, setType] = useState('Article');
  const [name, setName] = useState('My Article');
  const [author, setAuthor] = useState('Jane Doe');
  const json = JSON.stringify(
    { '@context': 'https://schema.org', '@type': type, name, author: { '@type': 'Person', name: author } },
    null,
    2
  );
  return (
    <Panel>
      <div className="grid-2">
        <Field label="Type">
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {['Article', 'Organization', 'Person', 'Product', 'Event'].map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Name"><input value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Author"><input value={author} onChange={(e) => setAuthor(e.target.value)} /></Field>
      </div>
      <div className="row"><CopyButton text={json} /></div>
      <Result>{`<script type="application/ld+json">\n${json}\n</script>`}</Result>
    </Panel>
  );
}

export function OpenGraphGenerator() {
  const [title, setTitle] = useState('My Page');
  const [desc, setDesc] = useState('Page description');
  const [img, setImg] = useState('https://example.com/og.png');
  const html = `<meta property="og:title" content="${title}">\n<meta property="og:description" content="${desc}">\n<meta property="og:image" content="${img}">\n<meta property="og:type" content="website">`;
  return (
    <Panel>
      <Field label="Title"><input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field label="Description"><input value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
      <Field label="Image URL"><input value={img} onChange={(e) => setImg(e.target.value)} /></Field>
      <div className="row"><CopyButton text={html} /></div>
      <Result>{html}</Result>
    </Panel>
  );
}

export function SerpPreview() {
  const [title, setTitle] = useState('Free Online Tools — NonaFile');
  const [url, setUrl] = useState('https://example.com');
  const [desc, setDesc] = useState('115 free browser-based tools for PDF, images, text and more.');
  return (
    <Panel>
      <Field label="Title"><input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field label="URL"><input value={url} onChange={(e) => setUrl(e.target.value)} /></Field>
      <Field label="Description">
        <textarea className="ta" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} />
      </Field>
      <div className="result" style={{ fontFamily: 'sans-serif' }}>
        <div style={{ color: '#1a0dab', fontSize: 12 }}>{url}</div>
        <div style={{ color: '#1a0dab', fontSize: 18 }}>{title}</div>
        <div style={{ color: '#4d5156', fontSize: 13 }}>{desc}</div>
      </div>
    </Panel>
  );
}

export function WebsiteWordCounter() {
  const [html, setHtml] = useState('');
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = text ? text.split(' ').length : 0;
  return (
    <Panel>
      <Field label="Paste page HTML">
        <textarea className="ta" rows={8} value={html} onChange={(e) => setHtml(e.target.value)} />
      </Field>
      <Result>Words: {words}</Result>
    </Panel>
  );
}

export function SeoChecker() {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [h1, setH1] = useState('');
  const checks = [
    { label: 'Title 30–60 chars', ok: title.length >= 30 && title.length <= 60 },
    { label: 'Meta description 120–160 chars', ok: desc.length >= 120 && desc.length <= 160 },
    { label: 'Has a single H1', ok: h1.trim().length > 0 },
  ];
  const score = (checks.filter((c) => c.ok).length * 100) / checks.length;
  return (
    <Panel>
      <Field label="Title"><input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field label="Meta description">
        <textarea className="ta" rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} />
      </Field>
      <Field label="H1 heading"><input value={h1} onChange={(e) => setH1(e.target.value)} /></Field>
      <Result>
        {`Score: ${score.toFixed(0)}%\n` + checks.map((c) => `${c.ok ? '✅' : '❌'} ${c.label}`).join('\n')}
      </Result>
    </Panel>
  );
}

export function RedirectChecker() {
  const [url, setUrl] = useState('');
  const [out, setOut] = useState('');
  const [loading, setLoading] = useState(false);
  const run = async () => {
    setLoading(true);
    setOut('');
    try {
      const data = await api('/util/redirect', { method: 'POST', body: { url } });
      setOut(
        `Final URL: ${data.finalUrl}\nStatus: ${data.status}\n\n${data.chain
          .map((c) => `${c.status} ${c.url}`)
          .join('\n')}`
      );
    } catch (e) {
      setOut('Error: ' + e.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Panel>
      <Field label="URL">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" />
      </Field>
      <button className="btn btn-primary" onClick={run} disabled={loading || !url}>
        {loading ? 'Checking…' : 'Check redirects'}
      </button>
      {out && <Result>{out}</Result>}
    </Panel>
  );
}