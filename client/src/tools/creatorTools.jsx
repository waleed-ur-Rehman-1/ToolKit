import { useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import html2canvas from 'html2canvas';
import { Panel, Field, Result, FileInput, fileToDataUrl, downloadBlob, CopyButton } from '../components/ui.jsx';
import { BioPreview, DatingCard, PortfolioPreview } from '../components/previews.jsx';
import { api } from '../api.js';

const origin = () => window.location.origin;

function bioHtml(c) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${c.name}</title><style>body{font-family:system-ui,sans-serif;background:#f8fafc;margin:0;display:grid;place-items:center;min-height:100vh}.card{background:#fff;border:1px solid #e5e7eb;border-radius:18px;padding:28px;max-width:380px;width:90%;text-align:center}.avatar{width:80px;height:80px;border-radius:50%;margin:0 auto 12px;background:${c.color};color:#fff;display:grid;place-items:center;font-size:30px;font-weight:800;overflow:hidden}.avatar img{width:100%;height:100%;object-fit:cover}a.link{display:block;margin:10px 0;padding:12px;border-radius:10px;background:${c.color};color:#fff;text-decoration:none;font-weight:600}</style></head><body><div class="card"><div class="avatar">${c.avatar ? `<img src="${c.avatar}">` : (c.name || 'N')[0]}</div><h1>${c.name}</h1><p>${c.bio || ''}</p>${(c.links || []).filter((l) => l.url).map((l) => `<a class="link" href="${l.url}" target="_blank" rel="noreferrer">${l.label || l.url}</a>`).join('')}</div></body></html>`;
}

function portfolioHtml(c) {
  const dark = c.template === 'dark';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${c.name}</title><style>body{font-family:system-ui,sans-serif;margin:0;background:${dark ? '#0f172a' : '#fff'};color:${dark ? '#e2e8f0' : '#0f172a'}}.wrap{max-width:900px;margin:40px auto;padding:0 20px}h1{margin-bottom:4px}.role{color:#e5322d;font-weight:700}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}.project{border:1px solid ${dark ? '#1e293b' : '#e2e8f0'};border-radius:12px;padding:16px}.skills span{display:inline-block;background:${dark ? '#1e293b' : '#f1f5f9'};padding:4px 10px;border-radius:999px;font-size:12px;margin:3px}</style></head><body><div class="wrap"><h1>${c.name}</h1><p class="role">${c.role || ''}</p><p>${c.about || ''}</p><p class="skills">${(c.skills || '').split(',').map((s) => `<span>${s.trim()}</span>`).join('')}</p><div class="grid">${(c.projects || []).map((p) => `<div class="project"><h3>${p.title || ''}</h3><p>${p.desc || ''}</p>${p.link ? `<a href="${p.link}" target="_blank" rel="noreferrer">${p.link}</a>` : ''}</div>`).join('')}</div></div></body></html>`;
}

export function BioLinkGenerator({ edit }) {
  const init = edit?.initial || {
    name: 'Your Name',
    bio: 'Creator • Developer • Designer',
    color: '#e5322d',
    avatar: '',
    links: [{ label: 'Website', url: 'https://example.com' }],
  };
  const [c, setC] = useState({ ...init, links: init.links || [] });
  const [pub, setPub] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const set = (k) => (e) => setC({ ...c, [k]: e.target.value });
  const setLink = (i, k, v) => setC({ ...c, links: c.links.map((l, idx) => (idx === i ? { ...l, [k]: v } : l)) });

  const publish = async () => {
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      if (edit) {
        await api('/pages/' + edit.slug, { method: 'PUT', body: { editToken: edit.token, content: c } });
        setMsg('Changes saved.');
      } else {
        const r = await api('/pages', { method: 'POST', body: { type: 'bio', content: c } });
        setPub(r);
      }
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  return (
    <Panel>
      <div className="grid-2">
        <Field label="Name"><input value={c.name} onChange={set('name')} /></Field>
        <Field label="Accent color"><input type="color" value={c.color} onChange={set('color')} style={{ height: 42 }} /></Field>
      </div>
      <Field label="Bio"><textarea className="ta" rows={2} value={c.bio} onChange={set('bio')} /></Field>
      <Field label="Avatar image">
        <FileInput
          accept="image/*"
          label="Upload avatar"
          onFiles={async (files) => setC({ ...c, avatar: await fileToDataUrl(files[0], 300) })}
        />
      </Field>

      <h4 style={{ margin: '14px 0 8px' }}>Links</h4>
      {c.links.map((l, i) => (
        <div key={i} className="row" style={{ marginBottom: 8 }}>
          <input value={l.label} onChange={(e) => setLink(i, 'label', e.target.value)} placeholder="Label" style={{ maxWidth: 160 }} />
          <input value={l.url} onChange={(e) => setLink(i, 'url', e.target.value)} placeholder="https://…" style={{ maxWidth: 280 }} />
          <button className="btn" onClick={() => setC({ ...c, links: c.links.filter((_, idx) => idx !== i) })}>×</button>
        </div>
      ))}
      <div className="row" style={{ marginBottom: 12 }}>
        <button className="btn" onClick={() => setC({ ...c, links: [...c.links, { label: '', url: '' }] })}>+ Add link</button>
      </div>

      <div className="row">
        <button className="btn btn-primary" onClick={publish} disabled={busy}>
          {busy ? 'Saving…' : edit ? 'Save changes' : 'Publish page'}
        </button>
        <button className="btn" onClick={() => downloadBlob('bio-link.html', bioHtml(c), 'text/html')}>
          Download HTML
        </button>
      </div>

      {err && <div className="error">{err}</div>}
      {msg && <Result>{msg}</Result>}
      {pub && (
        <>
          <Result>
            {`Share link: ${origin()}/p/${pub.slug}\nEdit link: ${origin()}/edit/${pub.slug}?token=${pub.editToken}`}
          </Result>
          <div className="row" style={{ marginTop: 10 }}>
            <CopyButton text={`${origin()}/p/${pub.slug}`} />
            <a className="btn" href={`/p/${pub.slug}`} target="_blank" rel="noreferrer">Open page</a>
          </div>
        </>
      )}

      <BioPreview c={c} />
    </Panel>
  );
}

export function PortfolioBuilder({ edit }) {
  const init = edit?.initial || {
    template: 'minimal',
    name: 'Your Name',
    role: 'Product Designer',
    about: 'Short introduction about you, your work and what you love building.',
    skills: 'UI, UX, React',
    projects: [{ title: 'Project One', desc: 'Short description', link: 'https://example.com' }],
  };
  const [c, setC] = useState({ ...init, projects: init.projects || [] });
  const [pub, setPub] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const set = (k) => (e) => setC({ ...c, [k]: e.target.value });
  const setProj = (i, k, v) => setC({ ...c, projects: c.projects.map((p, idx) => (idx === i ? { ...p, [k]: v } : p)) });

  const publish = async () => {
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      if (edit) {
        await api('/pages/' + edit.slug, { method: 'PUT', body: { editToken: edit.token, content: c } });
        setMsg('Changes saved.');
      } else {
        const r = await api('/pages', { method: 'POST', body: { type: 'portfolio', content: c } });
        setPub(r);
      }
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  return (
    <Panel>
      <div className="grid-2">
        <Field label="Template">
          <select value={c.template} onChange={set('template')}>
            <option value="minimal">Minimal</option>
            <option value="dark">Dark</option>
            <option value="bold">Bold</option>
          </select>
        </Field>
        <Field label="Name"><input value={c.name} onChange={set('name')} /></Field>
        <Field label="Role"><input value={c.role} onChange={set('role')} /></Field>
        <Field label="Skills (comma separated)"><input value={c.skills} onChange={set('skills')} /></Field>
      </div>
      <Field label="About"><textarea className="ta" rows={3} value={c.about} onChange={set('about')} /></Field>

      <h4 style={{ margin: '14px 0 8px' }}>Projects</h4>
      {c.projects.map((p, i) => (
        <div key={i} className="row" style={{ marginBottom: 8 }}>
          <input value={p.title} onChange={(e) => setProj(i, 'title', e.target.value)} placeholder="Title" style={{ maxWidth: 160 }} />
          <input value={p.desc} onChange={(e) => setProj(i, 'desc', e.target.value)} placeholder="Description" style={{ maxWidth: 240 }} />
          <input value={p.link} onChange={(e) => setProj(i, 'link', e.target.value)} placeholder="Link" style={{ maxWidth: 200 }} />
          <button className="btn" onClick={() => setC({ ...c, projects: c.projects.filter((_, idx) => idx !== i) })}>×</button>
        </div>
      ))}
      <div className="row" style={{ marginBottom: 12 }}>
        <button className="btn" onClick={() => setC({ ...c, projects: [...c.projects, { title: '', desc: '', link: '' }] })}>+ Add project</button>
      </div>

      <div className="row">
        <button className="btn btn-primary" onClick={publish} disabled={busy}>
          {busy ? 'Saving…' : edit ? 'Save changes' : 'Publish portfolio'}
        </button>
        <button className="btn" onClick={() => downloadBlob('portfolio.html', portfolioHtml(c), 'text/html')}>
          Download HTML
        </button>
      </div>

      {err && <div className="error">{err}</div>}
      {msg && <Result>{msg}</Result>}
      {pub && (
        <>
          <Result>
            {`Share link: ${origin()}/p/${pub.slug}\nEdit link: ${origin()}/edit/${pub.slug}?token=${pub.editToken}`}
          </Result>
          <div className="row" style={{ marginTop: 10 }}>
            <CopyButton text={`${origin()}/p/${pub.slug}`} />
            <a className="btn" href={`/p/${pub.slug}`} target="_blank" rel="noreferrer">Open portfolio</a>
          </div>
        </>
      )}

      <PortfolioPreview c={c} />
    </Panel>
  );
}

export function DatingProfileCreator() {
  const [c, setC] = useState({
    name: 'Alex', age: 28, location: 'Berlin', bio: 'Coffee, climbing and good conversations.',
    interests: 'Travel, Music, Coffee', photo: '', color: '#fce7f3',
  });
  const [pub, setPub] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const cardRef = useRef(null);

  const set = (k) => (e) => setC({ ...c, [k]: e.target.value });

  const publish = async () => {
    setBusy(true);
    setErr('');
    try {
      const r = await api('/pages', { method: 'POST', body: { type: 'dating', content: c } });
      setPub(r);
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  const downloadPng = async () => {
    if (!cardRef.current) return;
    const canvas = await html2canvas(cardRef.current, { backgroundColor: '#ffffff', scale: 2 });
    canvas.toBlob((blob) => blob && downloadBlob('dating-profile.png', blob, 'image/png'));
  };

  return (
    <Panel>
      <div className="grid-2">
        <Field label="Name"><input value={c.name} onChange={set('name')} /></Field>
        <Field label="Age"><input type="number" value={c.age} onChange={set('age')} /></Field>
        <Field label="Location"><input value={c.location} onChange={set('location')} /></Field>
        <Field label="Card color"><input type="color" value={c.color} onChange={set('color')} style={{ height: 42 }} /></Field>
      </div>
      <Field label="Bio"><textarea className="ta" rows={2} value={c.bio} onChange={set('bio')} /></Field>
      <Field label="Interests (comma separated)"><input value={c.interests} onChange={set('interests')} /></Field>
      <Field label="Photo">
        <FileInput accept="image/*" label="Upload photo" onFiles={async (files) => setC({ ...c, photo: await fileToDataUrl(files[0], 300) })} />
      </Field>

      <div className="row">
        <button className="btn btn-primary" onClick={publish} disabled={busy}>{busy ? 'Publishing…' : 'Publish to board'}</button>
        <button className="btn" onClick={downloadPng}>Download PNG</button>
        <a className="btn" href="/board">Open board</a>
      </div>

      {err && <div className="error">{err}</div>}
      {pub && (
        <>
          <Result>{`Profile page: ${origin()}/p/${pub.slug}\nPublic board: ${origin()}/board`}</Result>
          <div className="row" style={{ marginTop: 10 }}>
            <a className="btn" href={`/p/${pub.slug}`} target="_blank" rel="noreferrer">Open profile</a>
          </div>
        </>
      )}

      <div ref={cardRef} style={{ background: '#fff', padding: 12, borderRadius: 16 }}>
        <DatingCard c={c} />
      </div>
    </Panel>
  );
}

function loadImg(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function FakeChatGenerator() {
  const [platform, setPlatform] = useState('WhatsApp');
  const [contact, setContact] = useState('Alex');
  const [raw, setRaw] = useState('Them: Hey! How are you?\nMe: Doing great, thanks!\nThem: Want to grab coffee later?');
  const ref = useRef(null);

  const headerBg =
    platform === 'WhatsApp' ? '#075e54' : platform === 'Messenger' ? '#0084ff' : 'linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)';

  const msgs = raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^(me|you|them|other)\s*:\s*(.*)$/i);
      if (m) return { side: /^(me|you)$/i.test(m[1]) ? 'me' : 'them', text: m[2] };
      return { side: 'them', text: l };
    });

  const download = async () => {
    if (!ref.current) return;
    const canvas = await html2canvas(ref.current, { backgroundColor: '#ffffff', scale: 2 });
    canvas.toBlob((blob) => blob && downloadBlob('fake-chat.png', blob, 'image/png'));
  };

  return (
    <Panel>
      <div className="grid-2">
        <Field label="Platform">
          <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
            <option>WhatsApp</option>
            <option>Messenger</option>
            <option>Instagram</option>
          </select>
        </Field>
        <Field label="Contact name"><input value={contact} onChange={(e) => setContact(e.target.value)} /></Field>
      </div>
      <Field label="Messages (one per line: “Me: …” or “Them: …”)">
        <textarea className="ta" rows={6} value={raw} onChange={(e) => setRaw(e.target.value)} />
      </Field>
      <button className="btn btn-primary" onClick={download}>Download PNG</button>

      <div ref={ref} style={{ padding: 16, background: '#fff', display: 'inline-block', marginTop: 14 }}>
        <div className="chat-preview" style={{ margin: 0 }}>
          <div className="chat-head" style={{ background: headerBg }}>
            <div className="chat-avatar">{(contact || 'A')[0]}</div>
            <span>{contact || 'Contact'}</span>
          </div>
          <div className="chat-body">
            {msgs.map((m, i) => (
              <div key={i} className={`bubble ${m.side}`}>{m.text}</div>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}

export function MemeGenerator() {
  const [file, setFile] = useState(null);
  const [top, setTop] = useState('Top text');
  const [bottom, setBottom] = useState('Bottom text');
  const [size, setSize] = useState(48);
  const canvasRef = useRef(null);

  async function renderMeme() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = 600;
    let h = 400;

    if (file) {
      const img = await loadImg(file);
      w = img.width;
      h = img.height;
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(img, 0, 0, w, h);
    } else {
      canvas.width = w;
      canvas.height = h;
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#e2e8f0');
      g.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.font = `900 ${size}px Impact, Arial Black, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = Math.max(3, size / 12);
    ctx.lineJoin = 'round';
    const draw = (text, y) => {
      ctx.strokeText(text.toUpperCase(), w / 2, y);
      ctx.fillText(text.toUpperCase(), w / 2, y);
    };
    draw(top, size + 10);
    draw(bottom, h - 16);
  }

  useEffect(() => {
    renderMeme();
  }, [file]);

  return (
    <Panel>
      <FileInput accept="image/*" onFiles={(f) => setFile(f[0])} label="Upload image (optional)" />
      <div className="grid-2">
        <Field label="Top text"><input value={top} onChange={(e) => setTop(e.target.value)} /></Field>
        <Field label="Bottom text"><input value={bottom} onChange={(e) => setBottom(e.target.value)} /></Field>
      </div>
      <Field label={`Font size: ${size}`}>
        <input type="range" min="20" max="90" value={size} onChange={(e) => setSize(Number(e.target.value))} />
      </Field>
      <div className="row">
        <button className="btn btn-primary" onClick={renderMeme}>Render preview</button>
        <button
          className="btn"
          onClick={() => {
            const c = canvasRef.current;
            c.toBlob((b) => b && downloadBlob('meme.png', b, 'image/png'));
          }}
        >
          Download PNG
        </button>
      </div>
      <canvas ref={canvasRef} width={600} height={400} />
    </Panel>
  );
}

export function TextToHandwriting() {
  const [text, setText] = useState('Dear diary,\n\nToday I built a full MERN project with 115 tools.');
  const [font, setFont] = useState('cursive');
  const [size, setSize] = useState(30);
  const [lined, setLined] = useState(true);
  const [ready, setReady] = useState(false);
  const canvasRef = useRef(null);

  const generate = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, W, H);

    if (lined) {
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      for (let y = 150; y < H - 80; y += 62) {
        ctx.beginPath();
        ctx.moveTo(70, y);
        ctx.lineTo(W - 70, y);
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#1e293b';
    ctx.font = `${size}px ${font}`;
    ctx.textBaseline = 'alphabetic';
    const maxW = W - 150;
    const lineH = Math.max(46, size * 1.7);
    let x = 80;
    let y = 140;

    text.split('\n').forEach((para) => {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) {
        y += lineH;
        x = 80;
        return;
      }
      words.forEach((word) => {
        const w = ctx.measureText(word).width;
        if (x + w > maxW) {
          x = 80;
          y += lineH;
        }
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((Math.random() - 0.5) * 0.05);
        ctx.fillText(word, 0, 0);
        ctx.restore();
        x += w + ctx.measureText(' ').width * 1.1;
      });
      x = 80;
      y += lineH;
    });

    setReady(true);
  };

  const downloadPng = () => {
    canvasRef.current.toBlob((b) => b && downloadBlob('handwriting.png', b, 'image/png'));
  };

  const downloadPdf = async () => {
    const blob = await new Promise((r) => canvasRef.current.toBlob(r, 'image/png'));
    if (!blob) return;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const pdf = await PDFDocument.create();
    const img = await pdf.embedPng(bytes);
    const page = pdf.addPage([595, 842]);
    page.drawImage(img, { x: 0, y: 0, width: 595, height: 842 });
    downloadBlob('handwriting.pdf', await pdf.save(), 'application/pdf');
  };

  return (
    <Panel>
      <Field label="Text">
        <textarea className="ta" rows={6} value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      <div className="grid-2">
        <Field label="Font style">
          <select value={font} onChange={(e) => setFont(e.target.value)}>
            <option value="cursive">Cursive</option>
            <option value="'Segoe Print', cursive">Segoe Print</option>
            <option value="'Comic Sans MS', cursive">Comic Sans</option>
            <option value="Georgia, serif">Georgia</option>
          </select>
        </Field>
        <Field label={`Font size: ${size}`}>
          <input type="range" min="20" max="46" value={size} onChange={(e) => setSize(Number(e.target.value))} />
        </Field>
      </div>
      <label className="row" style={{ marginBottom: 12 }}>
        <input type="checkbox" checked={lined} onChange={(e) => setLined(e.target.checked)} /> Lined paper
      </label>
      <div className="row">
        <button className="btn btn-primary" onClick={generate}>Generate handwriting</button>
        <button className="btn" onClick={downloadPng} disabled={!ready}>Download PNG</button>
        <button className="btn" onClick={downloadPdf} disabled={!ready}>Download PDF</button>
      </div>
      <canvas ref={canvasRef} width={1240} height={1754} />
    </Panel>
  );
}