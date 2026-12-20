import { useState } from 'react';
import { Panel, Result, CopyButton } from '../components/ui.jsx';
import { api } from '../api.js';

export function AIGen({ fields, buildPrompt, button = 'Generate' }) {
  const [v, setV] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, f.initial ?? (f.options ? f.options[0] : '')]))
  );
  const [out, setOut] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const run = async () => {
    setErr('');
    setLoading(true);
    try {
      const { text } = await api('/ai/generate', { method: 'POST', body: { prompt: buildPrompt(v) } });
      setOut(text);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  return (
    <Panel>
      {fields.map((f) => (
        <label className="field" key={f.name}>
          <span>{f.label}</span>
          {f.type === 'textarea' ? (
            <textarea className="ta" rows={4} value={v[f.name]} onChange={set(f.name)} placeholder={f.placeholder || ''} />
          ) : f.options ? (
            <select value={v[f.name]} onChange={set(f.name)}>
              {f.options.map((o) => <option key={o}>{o}</option>)}
            </select>
          ) : (
            <input value={v[f.name]} onChange={set(f.name)} placeholder={f.placeholder || ''} />
          )}
        </label>
      ))}
      <button className="btn btn-primary" onClick={run} disabled={loading}>
        {loading ? 'Generating…' : button}
      </button>
      {err && <div className="error">{err}</div>}
      {out && (
        <>
          <Result>{out}</Result>
          <div className="row" style={{ marginTop: 12 }}><CopyButton text={out} /></div>
        </>
      )}
    </Panel>
  );
}

export const AIParagraph = () => (
  <AIGen
    fields={[
      { name: 'topic', label: 'Topic', type: 'textarea', placeholder: 'e.g. benefits of remote work' },
      { name: 'tone', label: 'Tone', options: ['Neutral', 'Formal', 'Casual', 'Persuasive'] },
    ]}
    buildPrompt={(v) => `Write a ${v.tone.toLowerCase()} paragraph about: ${v.topic}`}
  />
);

export const AIEssay = () => (
  <AIGen
    fields={[
      { name: 'topic', label: 'Essay topic', type: 'textarea' },
      { name: 'words', label: 'Approx. word count', initial: '300' },
    ]}
    buildPrompt={(v) => `Write an essay of about ${v.words} words on: ${v.topic}`}
  />
);

export const AIEmail = () => (
  <AIGen
    fields={[
      { name: 'to', label: 'Recipient', placeholder: 'e.g. hiring manager' },
      { name: 'subject', label: 'Subject / purpose', type: 'textarea' },
      { name: 'tone', label: 'Tone', options: ['Professional', 'Friendly', 'Formal'] },
    ]}
    buildPrompt={(v) => `Write a ${v.tone.toLowerCase()} email to ${v.to} about: ${v.subject}`}
  />
);

export const AISummarizer = () => (
  <AIGen
    fields={[{ name: 'text', label: 'Text to summarize', type: 'textarea' }]}
    buildPrompt={(v) => `Summarize the following text:\n\n${v.text}`}
  />
);

export const AICoverLetter = () => (
  <AIGen
    fields={[
      { name: 'role', label: 'Job title' },
      { name: 'company', label: 'Company' },
      { name: 'skills', label: 'Key skills / experience', type: 'textarea' },
    ]}
    buildPrompt={(v) => `Write a cover letter for the role of ${v.role} at ${v.company}. Key skills: ${v.skills}`}
  />
);

export const AIResumeSummary = () => (
  <AIGen
    fields={[
      { name: 'role', label: 'Target role' },
      { name: 'experience', label: 'Experience summary', type: 'textarea' },
    ]}
    buildPrompt={(v) => `Write a professional resume summary for a ${v.role}. Experience: ${v.experience}`}
  />
);

export const AIMcq = () => (
  <AIGen
    fields={[
      { name: 'topic', label: 'Topic', type: 'textarea' },
      { name: 'count', label: 'Number of questions', initial: '5' },
    ]}
    buildPrompt={(v) => `Generate ${v.count} multiple-choice questions with answers about: ${v.topic}`}
  />
);

export const AIQuiz = () => (
  <AIGen
    fields={[
      { name: 'topic', label: 'Topic', type: 'textarea' },
      { name: 'count', label: 'Number of questions', initial: '10' },
    ]}
    buildPrompt={(v) => `Generate a ${v.count}-question quiz about: ${v.topic}`}
  />
);

export const AIReword = () => (
  <AIGen
    fields={[{ name: 'text', label: 'Text to reword', type: 'textarea' }]}
    buildPrompt={(v) => `Reword the following text to sound fresh and clear:\n\n${v.text}`}
  />
);

export const AIMeetingNotes = () => (
  <AIGen
    fields={[{ name: 'notes', label: 'Raw notes / transcript', type: 'textarea' }]}
    buildPrompt={(v) => `Turn these raw notes into clean meeting notes with action items:\n\n${v.notes}`}
  />
);