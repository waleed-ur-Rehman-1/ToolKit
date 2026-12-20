import { useMemo, useState } from 'react';
import { Panel, Result, CopyButton, DownloadButton } from '../components/ui.jsx';

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function TextTransform({ placeholder = 'Type or paste text…', transform, filename = 'result.txt' }) {
  const [t, setT] = useState('');
  const out = transform(t);
  return (
    <Panel>
      <textarea className="ta" rows={10} value={t} onChange={(e) => setT(e.target.value)} placeholder={placeholder} />
      <div className="row" style={{ marginTop: 12 }}>
        <CopyButton text={out} />
        <DownloadButton filename={filename} content={out} />
      </div>
      <Result>{out}</Result>
    </Panel>
  );
}

export function WordCounter() {
  const [t, setT] = useState('');
  const stats = useMemo(() => {
    const words = t.trim() ? t.trim().split(/\s+/).length : 0;
    return {
      words,
      characters: t.length,
      'no spaces': t.replace(/\s/g, '').length,
      sentences: (t.match(/[.!?]+(\s|$)/g) || []).length || (t.trim() ? 1 : 0),
      paragraphs: t.trim() ? t.split(/\n\s*\n/).filter(Boolean).length : 0,
      'reading min': Math.ceil(words / 200),
    };
  }, [t]);
  return (
    <Panel>
      <textarea className="ta" rows={10} value={t} onChange={(e) => setT(e.target.value)} placeholder="Type or paste text…" />
      <div className="stat-grid">
        {Object.entries(stats).map(([k, v]) => (
          <div className="stat" key={k}>
            <span>{v}</span>
            <small>{k}</small>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function CharacterCounter() {
  const [t, setT] = useState('');
  return (
    <Panel>
      <textarea className="ta" rows={8} value={t} onChange={(e) => setT(e.target.value)} />
      <div className="stat-grid">
        <div className="stat"><span>{t.length}</span><small>characters</small></div>
        <div className="stat"><span>{t.replace(/\s/g, '').length}</span><small>no spaces</small></div>
        <div className="stat"><span>{t.split(/\n/).length}</span><small>lines</small></div>
      </div>
    </Panel>
  );
}

export function SentenceCounter() {
  const [t, setT] = useState('');
  const count = (t.match(/[.!?]+(\s|$)/g) || []).length || (t.trim() ? 1 : 0);
  return (
    <Panel>
      <textarea className="ta" rows={8} value={t} onChange={(e) => setT(e.target.value)} />
      <Result>{count} sentence{count === 1 ? '' : 's'}</Result>
    </Panel>
  );
}

const CASES = [
  ['UPPERCASE', (s) => s.toUpperCase()],
  ['lowercase', (s) => s.toLowerCase()],
  ['Title Case', (s) => s.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase())],
  ['Sentence case', (s) => s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase())],
  ['tOGGLE cASE', (s) => s.replace(/./g, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()))],
  ['camelCase', (s) => s.toLowerCase().replace(/[^a-z0-9]+(.)/g, (_, c) => c.toUpperCase())],
  ['snake_case', (s) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')],
  ['kebab-case', (s) => slugify(s)],
];

export function CaseConverter() {
  const [t, setT] = useState('');
  const [mode, setMode] = useState(0);
  const out = CASES[mode][1](t);
  return (
    <Panel>
      <textarea className="ta" rows={8} value={t} onChange={(e) => setT(e.target.value)} />
      <div className="row" style={{ marginTop: 12 }}>
        <select value={mode} onChange={(e) => setMode(Number(e.target.value))} style={{ maxWidth: 200 }}>
          {CASES.map(([n], i) => (
            <option key={n} value={i}>{n}</option>
          ))}
        </select>
        <CopyButton text={out} />
        <DownloadButton filename="case.txt" content={out} />
      </div>
      <Result>{out}</Result>
    </Panel>
  );
}

export function RemoveDuplicates() {
  return <TextTransform transform={(t) => [...new Set(t.split('\n'))].join('\n')} filename="deduped.txt" />;
}

export function TextReverser() {
  const [t, setT] = useState('');
  const [byWords, setByWords] = useState(false);
  const out = byWords ? t.split(/\s+/).reverse().join(' ') : [...t].reverse().join('');
  return (
    <Panel>
      <textarea className="ta" rows={8} value={t} onChange={(e) => setT(e.target.value)} />
      <div className="row" style={{ marginTop: 12 }}>
        <label>
          <input type="checkbox" checked={byWords} onChange={(e) => setByWords(e.target.checked)} /> Reverse words instead of characters
        </label>
        <CopyButton text={out} />
      </div>
      <Result>{out}</Result>
    </Panel>
  );
}

export function TextToSlug() {
  return <TextTransform transform={(t) => slugify(t)} filename="slug.txt" />;
}

const LOREM = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat'.split(' ');

export function LoremIpsum() {
  const [count, setCount] = useState(5);
  const [type, setType] = useState('paragraphs');
  const out = useMemo(() => {
    const makeSentence = () => {
      const n = 8 + Math.floor(Math.random() * 10);
      return Array.from({ length: n }, () => LOREM[Math.floor(Math.random() * LOREM.length)]).join(' ') + '.';
    };
    if (type === 'words') {
      return Array.from({ length: count }, () => LOREM[Math.floor(Math.random() * LOREM.length)]).join(' ');
    }
    if (type === 'sentences') {
      return Array.from({ length: count }, makeSentence).join(' ');
    }
    return Array.from({ length: count }, () => Array.from({ length: 4 }, makeSentence).join(' ')).join('\n\n');
  }, [count, type]);

  return (
    <Panel>
      <div className="grid-2">
        <label className="field">
          <span>Count</span>
          <input type="number" min={1} max={100} value={count} onChange={(e) => setCount(Number(e.target.value))} />
        </label>
        <label className="field">
          <span>Type</span>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="paragraphs">Paragraphs</option>
            <option value="sentences">Sentences</option>
            <option value="words">Words</option>
          </select>
        </label>
      </div>
      <div className="row"><CopyButton text={out} /></div>
      <Result>{out}</Result>
    </Panel>
  );
}

export function TextDiff() {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const linesA = a.split('\n');
  const linesB = b.split('\n');
  const diff = useMemo(() => {
    const max = Math.max(linesA.length, linesB.length);
    const out = [];
    for (let i = 0; i < max; i++) {
      const x = linesA[i] ?? '';
      const y = linesB[i] ?? '';
      if (x === y) out.push({ type: 'same', text: x });
      else {
        if (x) out.push({ type: 'del', text: x });
        if (y) out.push({ type: 'add', text: y });
      }
    }
    return out;
  }, [a, b]);

  return (
    <Panel>
      <div className="grid-2">
        <label className="field">
          <span>Original</span>
          <textarea className="ta" rows={8} value={a} onChange={(e) => setA(e.target.value)} />
        </label>
        <label className="field">
          <span>Changed</span>
          <textarea className="ta" rows={8} value={b} onChange={(e) => setB(e.target.value)} />
        </label>
      </div>
      <Result>
        {diff.map((d, i) => (
          <div
            key={i}
            style={{
              color: d.type === 'add' ? '#4ade80' : d.type === 'del' ? '#f87171' : '#94a3b8',
              textDecoration: d.type === 'del' ? 'line-through' : 'none',
            }}
          >
            {d.type === 'add' ? '+ ' : d.type === 'del' ? '- ' : '  '}
            {d.text}
          </div>
        ))}
      </Result>
    </Panel>
  );
}

export function LineBreakRemover() {
  return <TextTransform transform={(t) => t.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim()} filename="single-line.txt" />;
}