import { useRef, useState } from 'react';
import { Panel, Field, Result, CopyButton, downloadBlob } from '../components/ui.jsx';
import { AIGen } from './aiTools.jsx';

export function ResumeBuilder() {
  const [f, setF] = useState({
    name: '', role: '', email: '', phone: '', summary: '', experience: '', education: '', skills: '',
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${f.name} — Resume</title>
<style>body{font-family:Arial,sans-serif;max-width:800px;margin:40px auto;padding:0 20px;line-height:1.5}h1{margin-bottom:4px}h2{border-bottom:1px solid #ccc;padding-bottom:4px;margin-top:24px}</style>
</head><body>
<h1>${f.name}</h1><p>${f.role} — ${f.email} — ${f.phone}</p>
<h2>Summary</h2><p>${f.summary}</p>
<h2>Experience</h2><p>${f.experience.replace(/\n/g, '<br>')}</p>
<h2>Education</h2><p>${f.education}</p>
<h2>Skills</h2><p>${f.skills}</p>
</body></html>`;

  return (
    <Panel>
      <div className="grid-2">
        <Field label="Full name"><input value={f.name} onChange={set('name')} /></Field>
        <Field label="Role"><input value={f.role} onChange={set('role')} /></Field>
        <Field label="Email"><input value={f.email} onChange={set('email')} /></Field>
        <Field label="Phone"><input value={f.phone} onChange={set('phone')} /></Field>
      </div>
      <Field label="Summary"><textarea className="ta" rows={3} value={f.summary} onChange={set('summary')} /></Field>
      <Field label="Experience"><textarea className="ta" rows={4} value={f.experience} onChange={set('experience')} /></Field>
      <Field label="Education"><textarea className="ta" rows={2} value={f.education} onChange={set('education')} /></Field>
      <Field label="Skills"><input value={f.skills} onChange={set('skills')} /></Field>
      <button className="btn btn-primary" onClick={() => downloadBlob('resume.html', html, 'text/html')}>
        Download resume (HTML)
      </button>
    </Panel>
  );
}

export function AtsChecker() {
  const [resume, setResume] = useState('');
  const [jd, setJd] = useState('');
  const words = (s) => new Set(s.toLowerCase().match(/[a-z]{3,}/g) || []);
  const rw = words(resume);
  const jw = words(jd);
  const missing = [...jw].filter((w) => !rw.has(w));
  const matched = [...jw].filter((w) => rw.has(w));
  const score = jw.size ? Math.round((matched.length / jw.size) * 100) : 0;

  return (
    <Panel>
      <Field label="Resume text">
        <textarea className="ta" rows={6} value={resume} onChange={(e) => setResume(e.target.value)} />
      </Field>
      <Field label="Job description">
        <textarea className="ta" rows={6} value={jd} onChange={(e) => setJd(e.target.value)} />
      </Field>
      <Result>
        {`Match score: ${score}%\nMissing keywords: ${missing.slice(0, 20).join(', ') || '—'}\nMatched keywords: ${matched.slice(0, 20).join(', ') || '—'}`}
      </Result>
    </Panel>
  );
}

export const CoverLetterGenerator = () => (
  <AIGen
    fields={[
      { name: 'role', label: 'Role' },
      { name: 'company', label: 'Company' },
      { name: 'skills', label: 'Key skills', type: 'textarea' },
    ]}
    buildPrompt={(v) => `Write a cover letter for ${v.role} at ${v.company}. Skills: ${v.skills}`}
  />
);

const PREFIX = ['Nova', 'Lumen', 'Vertex', 'Orbit', 'Pulse', 'Apex', 'Echo', 'Flux', 'Zen', 'Atlas'];
const SUFFIX = ['Labs', 'Works', 'Studio', 'Tech', 'Digital', 'Co', 'Group', 'Solutions', 'Hub', 'Craft'];

export function BusinessNameGenerator() {
  const [kw, setKw] = useState('coffee');
  const [names, setNames] = useState([]);
  const gen = () => {
    const out = [];
    for (let i = 0; i < 8; i++) {
      out.push(`${PREFIX[Math.floor(Math.random() * PREFIX.length)]} ${kw} ${SUFFIX[Math.floor(Math.random() * SUFFIX.length)]}`);
    }
    setNames(out);
  };
  return (
    <Panel>
      <Field label="Keyword"><input value={kw} onChange={(e) => setKw(e.target.value)} /></Field>
      <button className="btn btn-primary" onClick={gen}>Generate names</button>
      {names.length > 0 && <Result>{names.join('\n')}</Result>}
    </Panel>
  );
}

export function InvoiceGenerator() {
  const [f, setF] = useState({ from: '', to: '', item: 'Service', qty: 1, price: 100, tax: 10 });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const subtotal = (Number(f.qty) || 0) * (Number(f.price) || 0);
  const tax = (subtotal * (Number(f.tax) || 0)) / 100;
  const total = subtotal + tax;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Invoice</title>
<style>body{font-family:Arial,sans-serif;max-width:800px;margin:40px auto;padding:0 20px}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #ccc;padding:8px;text-align:left}</style>
</head><body><h1>Invoice</h1><p><b>From:</b> ${f.from}<br><b>To:</b> ${f.to}</p>
<table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>
<tr><td>${f.item}</td><td>${f.qty}</td><td>${f.price}</td><td>${subtotal.toFixed(2)}</td></tr></table>
<p>Subtotal: ${subtotal.toFixed(2)}<br>Tax (${f.tax}%): ${tax.toFixed(2)}<br><b>Total: ${total.toFixed(2)}</b></p>
</body></html>`;

  return (
    <Panel>
      <div className="grid-2">
        <Field label="From"><input value={f.from} onChange={set('from')} /></Field>
        <Field label="To"><input value={f.to} onChange={set('to')} /></Field>
        <Field label="Item"><input value={f.item} onChange={set('item')} /></Field>
        <Field label="Qty"><input type="number" value={f.qty} onChange={set('qty')} /></Field>
        <Field label="Price"><input type="number" value={f.price} onChange={set('price')} /></Field>
        <Field label="Tax %"><input type="number" value={f.tax} onChange={set('tax')} /></Field>
      </div>
      <button className="btn btn-primary" onClick={() => downloadBlob('invoice.html', html, 'text/html')}>
        Download invoice
      </button>
    </Panel>
  );
}

export function YoutubeThumbnail() {
  const [title, setTitle] = useState('MY AWESOME VIDEO');
  const canvasRef = useRef(null);
  const draw = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, c.width, c.height);
    g.addColorStop(0, '#0ea5e9');
    g.addColorStop(1, '#7c3aed');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title.slice(0, 20), c.width / 2, c.height / 2);
  };
  return (
    <Panel>
      <Field label="Title text"><input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <button className="btn btn-primary" onClick={draw}>Render thumbnail</button>
      <canvas ref={canvasRef} width={1280} height={720} />
      <div className="row" style={{ marginTop: 12 }}>
        <button
          className="btn"
          onClick={() => {
            const c = canvasRef.current;
            c.toBlob((blob) => blob && downloadBlob('thumbnail.png', blob, 'image/png'));
          }}
        >
          Download PNG
        </button>
      </div>
    </Panel>
  );
}

export const YoutubeTitle = () => (
  <AIGen
    fields={[{ name: 'topic', label: 'Video topic', placeholder: 'e.g. 10 productivity hacks' }]}
    buildPrompt={(v) => `Generate 5 YouTube titles for a video about: ${v.topic}`}
  />
);

export const YoutubeDescription = () => (
  <AIGen
    fields={[{ name: 'topic', label: 'Video topic', placeholder: 'e.g. React tutorial for beginners' }]}
    buildPrompt={(v) => `Write a YouTube video description about: ${v.topic}`}
  />
);

export const InstagramBio = () => (
  <AIGen
    fields={[{ name: 'style', label: 'Your niche / style', placeholder: 'e.g. fitness coach, minimal aesthetic' }]}
    buildPrompt={(v) => `Write 3 short Instagram bios for someone in: ${v.style}`}
  />
);

export function HashtagGenerator() {
  const [kw, setKw] = useState('travel');
  const [tags, setTags] = useState([]);
  const gen = () => {
    const base = kw.toLowerCase().split(/\s+/).filter(Boolean);
    const out = new Set();
    base.forEach((b) => {
      out.add(`#${b}`);
      out.add(`#${b}life`);
      out.add(`#${b}daily`);
      out.add(`#${b}gram`);
      out.add(`#${b}lover`);
      out.add(`#${b}community`);
    });
    out.add('#viral');
    out.add('#explore');
    setTags([...out].slice(0, 20));
  };
  return (
    <Panel>
      <Field label="Keywords"><input value={kw} onChange={(e) => setKw(e.target.value)} /></Field>
      <button className="btn btn-primary" onClick={gen}>Generate hashtags</button>
      {tags.length > 0 && (
        <>
          <Result>{tags.join(' ')}</Result>
          <div className="row" style={{ marginTop: 10 }}><CopyButton text={tags.join(' ')} /></div>
        </>
      )}
    </Panel>
  );
}