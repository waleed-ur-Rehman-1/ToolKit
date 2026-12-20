import { useMemo, useState } from 'react';
import { Panel, Result, CopyButton, Field } from '../components/ui.jsx';
import { api } from '../api.js';

const TA = (props) => <textarea className="ta" rows={10} {...props} />;

export function JsonFormatter() {
  const [t, setT] = useState('');
  const [indent, setIndent] = useState(2);
  const out = useMemo(() => {
    try {
      return JSON.stringify(JSON.parse(t), null, indent);
    } catch (e) {
      return 'Invalid JSON: ' + e.message;
    }
  }, [t, indent]);
  return (
    <Panel>
      <TA value={t} onChange={(e) => setT(e.target.value)} placeholder='{"hello":"world"}' />
      <div className="row" style={{ marginTop: 12 }}>
        <select value={indent} onChange={(e) => setIndent(Number(e.target.value))} style={{ maxWidth: 140 }}>
          <option value={2}>2 spaces</option>
          <option value={4}>4 spaces</option>
          <option value={0}>minified</option>
        </select>
        <CopyButton text={out} />
      </div>
      <Result>{out}</Result>
    </Panel>
  );
}

export function JsonValidator() {
  const [t, setT] = useState('');
  let msg = 'Paste JSON to validate.';
  if (t.trim()) {
    try {
      JSON.parse(t);
      msg = '✅ Valid JSON';
    } catch (e) {
      msg = '❌ ' + e.message;
    }
  }
  return (
    <Panel>
      <TA value={t} onChange={(e) => setT(e.target.value)} />
      <Result>{msg}</Result>
    </Panel>
  );
}

function EncodeTool({ encode, decode, placeholder }) {
  const [t, setT] = useState('');
  const [mode, setMode] = useState('encode');
  let out = '';
  try {
    out = mode === 'encode' ? encode(t) : decode(t);
  } catch {
    out = 'Invalid input for ' + mode;
  }
  return (
    <Panel>
      <TA value={t} onChange={(e) => setT(e.target.value)} placeholder={placeholder} />
      <div className="row" style={{ marginTop: 12 }}>
        <select value={mode} onChange={(e) => setMode(e.target.value)} style={{ maxWidth: 160 }}>
          <option value="encode">Encode</option>
          <option value="decode">Decode</option>
        </select>
        <CopyButton text={out} />
      </div>
      <Result>{out}</Result>
    </Panel>
  );
}

export const Base64Tool = () => (
  <EncodeTool
    encode={(s) => btoa(unescape(encodeURIComponent(s)))}
    decode={(s) => decodeURIComponent(escape(atob(s)))}
    placeholder="Text or Base64…"
  />
);

export const UrlTool = () => (
  <EncodeTool encode={encodeURIComponent} decode={decodeURIComponent} placeholder="Text or URL-encoded string…" />
);

export function UuidGenerator() {
  const [list, setList] = useState([]);
  const gen = () => setList(Array.from({ length: 5 }, () => crypto.randomUUID()));
  return (
    <Panel>
      <button className="btn btn-primary" onClick={gen}>Generate 5 UUIDs</button>
      {list.length > 0 && (
        <>
          <Result>{list.join('\n')}</Result>
          <div className="row" style={{ marginTop: 12 }}><CopyButton text={list.join('\n')} /></div>
        </>
      )}
    </Panel>
  );
}

export function RegexTester() {
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('');
  const result = useMemo(() => {
    try {
      const re = new RegExp(pattern, flags);
      const matches = [...text.matchAll(re)].map((m) => ({ match: m[0], index: m.index }));
      return { ok: true, matches };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }, [pattern, flags, text]);

  return (
    <Panel>
      <div className="grid-2">
        <Field label="Pattern">
          <input value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="\\d+" />
        </Field>
        <Field label="Flags">
          <input value={flags} onChange={(e) => setFlags(e.target.value)} placeholder="gim" />
        </Field>
      </div>
      <Field label="Test string">
        <textarea className="ta" rows={6} value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      {result.ok ? (
        <Result>
          {result.matches.length} match(es):{'\n'}
          {result.matches.map((m, i) => `${i + 1}. "${m.match}" at index ${m.index}`).join('\n')}
        </Result>
      ) : (
        <Result>❌ {result.error}</Result>
      )}
    </Panel>
  );
}

export function HtmlFormatter() {
  const [t, setT] = useState('');
  const out = useMemo(() => {
    const s = t.replace(/>\s*</g, '>\n<');
    const indent = [];
    return s
      .split('\n')
      .map((line) => {
        if (/^<\/\w/.test(line)) indent.pop();
        const outLine = '  '.repeat(Math.max(0, indent.length)) + line.trim();
        if (/^<\w[^>]*[^\/]>$/.test(line.trim())) indent.push(1);
        return outLine;
      })
      .join('\n');
  }, [t]);
  return (
    <Panel>
      <TA value={t} onChange={(e) => setT(e.target.value)} />
      <div className="row" style={{ marginTop: 12 }}><CopyButton text={out} /></div>
      <Result>{out}</Result>
    </Panel>
  );
}

export function CssMinifier() {
  const [t, setT] = useState('');
  const out = t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,>])\s*/g, '$1').trim();
  return (
    <Panel>
      <TA value={t} onChange={(e) => setT(e.target.value)} />
      <div className="row" style={{ marginTop: 12 }}><CopyButton text={out} /></div>
      <Result>{out}</Result>
    </Panel>
  );
}

export function SqlFormatter() {
  const [t, setT] = useState('');
  const KEYWORDS = ['SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'ON', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'AND', 'OR'];
  const out = t
    .replace(/\s+/g, ' ')
    .replace(new RegExp(`\\b(${KEYWORDS.join('|')})\\b`, 'gi'), (m) => `\n${m.toUpperCase()}`)
    .trim();
  return (
    <Panel>
      <TA value={t} onChange={(e) => setT(e.target.value)} placeholder="select * from users where id = 1" />
      <div className="row" style={{ marginTop: 12 }}><CopyButton text={out} /></div>
      <Result>{out}</Result>
    </Panel>
  );
}

export function JwtDecoder() {
  const [t, setT] = useState('');
  const parts = t.split('.');
  const decode = (p) => {
    try {
      return JSON.stringify(JSON.parse(atob(p.replace(/-/g, '+').replace(/_/g, '/'))), null, 2);
    } catch {
      return 'Invalid segment';
    }
  };
  const header = parts[0] ? decode(parts[0]) : '';
  const payload = parts[1] ? decode(parts[1]) : '';
  return (
    <Panel>
      <TA value={t} onChange={(e) => setT(e.target.value)} placeholder="eyJhbGciOi…" />
      <Result>{'HEADER:\n' + header + '\n\nPAYLOAD:\n' + payload}</Result>
    </Panel>
  );
}

export function LinkGuardScanner() {
  const [url, setUrl] = useState('');
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const run = async () => {
    setBusy(true);
    setErr('');
    setData(null);
    try {
      const r = await api('/util/scan', { method: 'POST', body: { url } });
      setData(r);
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  return (
    <Panel>
      <Field label="Website URL">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" />
      </Field>
      <button className="btn btn-primary" onClick={run} disabled={busy || !url}>
        {busy ? 'Scanning…' : 'Scan URL'}
      </button>
      {err && <div className="error">{err}</div>}
      {data && (
        <>
          <div className="stat-grid">
            <div className="stat"><span>{data.score}</span><small>security score</small></div>
            <div className="stat"><span>{data.status || '—'}</span><small>HTTP status</small></div>
            <div className="stat"><span>{data.tls ? data.tls.daysLeft + 'd' : '—'}</span><small>TLS expiry</small></div>
          </div>
          {data.flags?.length > 0 && <Result>{data.flags.map((f) => '⚠️ ' + f).join('\n')}</Result>}
          <Result>
            {'Final URL: ' + data.finalUrl + '\n\nRedirects:\n' +
              (data.chain || []).map((c) => `${c.status} ${c.url}`).join('\n') +
              '\n\nSecurity headers:\n' +
              Object.entries(data.security || {}).map(([k, v]) => `${v ? '✅' : '❌'} ${k}`).join('\n') +
              '\n\nDNS: ' + JSON.stringify(data.dns) +
              '\nTLS: ' + JSON.stringify(data.tls)}
          </Result>
        </>
      )}
    </Panel>
  );
}