import { useEffect, useRef, useState } from 'react';
import { Panel, Field, Result } from '../components/ui.jsx';

const TEXTS = [
  'The quick brown fox jumps over the lazy dog while the sun sets behind the quiet hills. Practice every day to improve your speed and accuracy on the keyboard.',
  'Small consistent steps build strong habits over time. Focus on accuracy first, then gently increase your pace without looking down at your hands.',
];

export function TypingSpeedTest() {
  const [duration, setDuration] = useState(60);
  const [target, setTarget] = useState(() => TEXTS[Math.floor(Math.random() * TEXTS.length)]);
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [done, setDone] = useState(false);
  const [finished, setFinished] = useState(null);

  useEffect(() => {
    if (!startedAt || done) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [startedAt, done]);

  function finishStats() {
    const el = Math.max(0.1, (Date.now() - startedAt) / 1000);
    const correct = [...typed].filter((c, i) => c === target[i]).length;
    const wpm = (correct / 5) / (el / 60);
    const acc = typed.length ? (correct / typed.length) * 100 : 0;
    setFinished({ wpm: Math.round(wpm), acc: Math.round(acc), correct, typed: typed.length, elapsed: Math.round(el) });
    setDone(true);
  }

  useEffect(() => {
    if (!startedAt || done || !duration) return;
    if ((now - startedAt) / 1000 >= duration) finishStats();
  }, [now, startedAt, done, duration, typed, target]);

  const reset = (newDuration = duration) => {
    setDuration(newDuration);
    setTyped('');
    setStartedAt(0);
    setDone(false);
    setFinished(null);
    setNow(Date.now());
    setTarget(TEXTS[Math.floor(Math.random() * TEXTS.length)]);
  };

  const elapsed = startedAt ? (now - startedAt) / 1000 : 0;
  const liveCorrect = [...typed].filter((c, i) => c === target[i]).length;
  const liveWpm = elapsed > 0 ? (liveCorrect / 5) / (elapsed / 60) : 0;
  const liveAcc = typed.length ? (liveCorrect / typed.length) * 100 : 100;

  const onChange = (e) => {
    const value = e.target.value;
    if (done) return;
    if (!startedAt) {
      setStartedAt(Date.now());
      setNow(Date.now());
    }
    setTyped(value);
    if (target.length - value.length < 100) {
      setTarget((t) => t + ' ' + TEXTS[Math.floor(Math.random() * TEXTS.length)]);
    }
  };

  return (
    <Panel>
      <div className="row" style={{ marginBottom: 12 }}>
        <Field label="Mode">
          <select value={duration} onChange={(e) => reset(Number(e.target.value))} style={{ maxWidth: 180 }}>
            <option value={60}>1 minute</option>
            <option value={300}>5 minutes</option>
            <option value={0}>Endless</option>
          </select>
        </Field>
        <button className="btn" onClick={() => reset()}>Restart</button>
        {duration === 0 && startedAt && !done && (
          <button className="btn btn-primary" onClick={finishStats}>Finish</button>
        )}
      </div>

      <div className="typing-text">
        {target.split('').map((ch, i) => {
          const cls = i < typed.length ? (typed[i] === ch ? 'ok' : 'bad') : i === typed.length ? 'cur' : 'todo';
          return <span key={i} className={cls}>{ch}</span>;
        })}
      </div>

      <textarea
        className="ta"
        rows={4}
        style={{ marginTop: 12 }}
        value={typed}
        onChange={onChange}
        placeholder="Start typing here…"
        disabled={done}
      />

      <div className="stat-grid">
        <div className="stat"><span>{done && finished ? finished.wpm : Math.round(liveWpm)}</span><small>WPM</small></div>
        <div className="stat"><span>{done && finished ? finished.acc : Math.round(liveAcc)}%</span><small>accuracy</small></div>
        <div className="stat"><span>{typed.length}</span><small>chars typed</small></div>
        <div className="stat"><span>{duration ? Math.min(duration, Math.round(elapsed)) : Math.round(elapsed)}s</span><small>time</small></div>
      </div>

      {done && finished && (
        <Result>
          {`Finished! WPM: ${finished.wpm} · Accuracy: ${finished.acc}% · Correct chars: ${finished.correct}/${finished.typed} · Time: ${finished.elapsed}s`}
        </Result>
      )}
    </Panel>
  );
}

export function SpaceTypingBattle() {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [hud, setHud] = useState({ score: 0, lives: 3, level: 1 });

  const start = () => {
    stateRef.current = {
      words: [],
      typed: '',
      score: 0,
      lives: 3,
      level: 1,
      spawn: 0,
      last: performance.now(),
      over: false,
    };
    setHud({ score: 0, lives: 3, level: 1 });
    setGameOver(false);
    setRunning(true);
  };

  useEffect(() => {
    if (!running) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const WORDS = [
      'react', 'node', 'async', 'await', 'python', 'docker', 'linux', 'git', 'json', 'api',
      'fetch', 'stream', 'buffer', 'canvas', 'vector', 'pixel', 'code', 'debug', 'deploy',
      'cloud', 'merge', 'split', 'parse', 'query', 'index', 'cache', 'token', 'queue',
      'stack', 'heap', 'typescript', 'express', 'mongodb', 'server', 'client', 'build',
    ];
    const stars = Array.from({ length: 80 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.5 + 0.3,
      s: Math.random() * 0.02 + 0.005,
    }));

    const keyHandler = (e) => {
      const st = stateRef.current;
      if (!st || st.over) return;
      if (e.key.length !== 1 || !/[a-zA-Z]/.test(e.key)) return;
      const ch = e.key.toLowerCase();
      const next = st.typed + ch;
      const target = st.words.find((w) => w.text.startsWith(next));
      if (target) {
        st.typed = next;
        if (st.typed === target.text) {
          st.words = st.words.filter((w) => w !== target);
          st.score += 10;
          st.typed = '';
          if (st.score % 50 === 0) st.level += 1;
          setHud({ score: st.score, lives: st.lives, level: st.level });
        }
      } else {
        const single = st.words.find((w) => w.text.startsWith(ch));
        st.typed = single ? ch : '';
      }
    };

    window.addEventListener('keydown', keyHandler);

    let raf;
    const loop = (now) => {
      const st = stateRef.current;
      if (!st || st.over) return;
      const dt = Math.min(50, now - st.last);
      st.last = now;

      st.spawn += dt;
      const spawnEvery = Math.max(450, 1300 - st.level * 90);
      if (st.spawn > spawnEvery) {
        st.spawn = 0;
        const text = WORDS[Math.floor(Math.random() * WORDS.length)];
        st.words.push({
          text,
          x: 40 + Math.random() * (W - 220),
          y: -20,
          speed: 0.02 + st.level * 0.004 + Math.random() * 0.01,
        });
      }

      for (const w of st.words) w.y += w.speed * dt;

      const escaped = st.words.filter((w) => w.y > H - 10);
      if (escaped.length) {
        st.words = st.words.filter((w) => w.y <= H - 10);
        st.lives -= escaped.length;
        if (st.lives <= 0) {
          st.lives = 0;
          st.over = true;
        }
        setHud({ score: st.score, lives: st.lives, level: st.level });
      }

      ctx.fillStyle = '#070c1a';
      ctx.fillRect(0, 0, W, H);
      for (const s of stars) {
        s.y += s.s * dt;
        if (s.y > H) s.y = 0;
        ctx.fillStyle = `rgba(255,255,255,${0.25 + s.r * 0.3})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.textAlign = 'left';
      ctx.font = 'bold 20px monospace';
      for (const w of st.words) {
        const idx = w.text.startsWith(st.typed) ? st.typed.length : 0;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(w.text, w.x, w.y);
        if (idx > 0) {
          ctx.fillStyle = '#4ade80';
          ctx.fillText(w.text.slice(0, idx), w.x, w.y);
        }
      }

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('Typing: ' + st.typed.toUpperCase(), 20, H - 20);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px monospace';
      ctx.fillText('Type the falling words to destroy them. 3 lives.', 20, 26);

      if (st.over) {
        ctx.fillStyle = 'rgba(7,12,26,.82)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over', W / 2, H / 2 - 20);
        ctx.font = '18px sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`Score: ${st.score} · Level: ${st.level}`, W / 2, H / 2 + 18);
        ctx.fillText('Press Restart', W / 2, H / 2 + 48);
        window.removeEventListener('keydown', keyHandler);
        setRunning(false);
        setGameOver(true);
        return;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', keyHandler);
    };
  }, [running]);

  return (
    <Panel>
      <div className="row" style={{ marginBottom: 12 }}>
        <span className="cat-chip">Score: {hud.score}</span>
        <span className="cat-chip">Lives: {hud.lives}</span>
        <span className="cat-chip">Level: {hud.level}</span>
        <button className="btn btn-primary" onClick={start} disabled={running}>
          {gameOver ? 'Restart' : running ? 'Playing…' : 'Start Game'}
        </button>
      </div>
      <canvas ref={canvasRef} width={900} height={520} className="game-canvas" />
      <Result>Type the falling words with your keyboard. If a word reaches the bottom, you lose a life.</Result>
    </Panel>
  );
}