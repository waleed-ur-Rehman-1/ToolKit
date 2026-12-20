import { Router } from 'express';

const router = Router();

const SYSTEM =
  'You are a helpful writing assistant inside an online tools website. ' +
  'Always return clean, ready-to-use text. No preamble, no markdown fences.';

async function callOpenAI(prompt) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI error ${res.status}: ${err.slice(0, 200)}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

function mockResponse(prompt) {
  const p = prompt.toLowerCase();

  if (p.includes('summar')) {
    const body = prompt.split(':').slice(1).join(':').trim() || prompt;
    const sentences = body.split(/(?<=[.!?])\s+/).filter(Boolean);
    const take = sentences.slice(0, Math.max(2, Math.ceil(sentences.length * 0.3)));
    return `Summary:\n\n${take.join(' ')}\n\nKey points:\n- ${sentences.slice(0, 3).map((s) => s.trim()).join('\n- ')}`;
  }

  if (p.includes('email')) {
    return `Subject: Quick follow-up\n\nHi there,\n\nI hope this message finds you well. ${prompt.slice(0, 120)}...\n\nI wanted to reach out regarding the points above and see how we can move forward. Please let me know a time that works for you.\n\nBest regards,\n[Your Name]`;
  }

  if (p.includes('cover letter')) {
    return `Dear Hiring Manager,\n\nI am writing to express my strong interest in the position. ${prompt.slice(0, 160)}...\n\nThroughout my career I have developed skills that directly align with your requirements. I am confident I can contribute meaningfully to your team from day one.\n\nThank you for your time and consideration.\n\nSincerely,\n[Your Name]`;
  }

  if (p.includes('mcq') || p.includes('quiz')) {
    return `1. Which of the following best describes the main idea?\n   A) Option one\n   B) Option two\n   C) Option three\n   D) Option four\n   Answer: B\n\n2. What is the primary purpose of the topic?\n   A) Option one\n   B) Option two\n   C) Option three\n   D) Option four\n   Answer: C\n\n3. Which statement is correct?\n   A) Option one\n   B) Option two\n   C) Option three\n   D) Option four\n   Answer: A`;
  }

  return `Here is your generated content:\n\n${prompt.slice(0, 400)}...\n\n(Note: connect OPENAI_API_KEY in server/.env for real AI output.)`;
}

router.post('/generate', async (req, res, next) => {
  try {
    const { prompt } = req.body || {};
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ message: 'prompt is required' });
    }

    let text = null;
    try {
      text = await callOpenAI(prompt);
    } catch (err) {
      console.warn('OpenAI failed, using fallback:', err.message);
    }
    if (!text) text = mockResponse(prompt);

    res.json({ text });
  } catch (e) {
    next(e);
  }
});

export default router;