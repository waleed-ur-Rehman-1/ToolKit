import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
import jsQR from 'jsqr';
import { Panel, Result, CopyButton, Field, Num, FileInput } from '../components/ui.jsx';

export function QrCodeGenerator() {
  const [text, setText] = useState('https://example.com');
  const [dataUrl, setDataUrl] = useState('');
  useEffect(() => {
    QRCode.toDataURL(text || ' ', { width: 320, margin: 2 }).then(setDataUrl).catch(() => {});
  }, [text]);
  return (
    <Panel>
      <Field label="Text or URL"><input value={text} onChange={(e) => setText(e.target.value)} /></Field>
      {dataUrl && <img className="preview" src={dataUrl} alt="QR code" style={{ width: 320 }} />}
    </Panel>
  );
}

export function BarcodeGenerator() {
  const [text, setText] = useState('123456789012');
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) {
      try {
        JsBarcode(ref.current, text || '0', { format: 'CODE128', width: 2, height: 80 });
      } catch {}
    }
  }, [text]);
  return (
    <Panel>
      <Field label="Barcode value"><input value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <canvas ref={ref} />
    </Panel>
  );
}

export function PasswordGenerator() {
  const [len, setLen] = useState(16);
  const [pwd, setPwd] = useState('');
  const gen = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}';
    const arr = new Uint32Array(len);
    crypto.getRandomValues(arr);
    setPwd([...arr].map((n) => chars[n % chars.length]).join(''));
  };
  useEffect(gen, [len]);
  return (
    <Panel>
      <Field label={`Length: ${len}`}>
        <input type="range" min={6} max={64} value={len} onChange={(e) => setLen(Number(e.target.value))} />
      </Field>
      <Result>{pwd}</Result>
      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn btn-primary" onClick={gen}>Regenerate</button>
        <CopyButton text={pwd} />
      </div>
    </Panel>
  );
}

export function RandomNumber() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [n, setN] = useState('');
  const gen = () => setN(String(Math.floor(Math.random() * (max - min + 1)) + min));
  return (
    <Panel>
      <div className="grid-2">
        <Num label="Min" value={min} onChange={setMin} />
        <Num label="Max" value={max} onChange={setMax} />
      </div>
      <button className="btn btn-primary" onClick={gen}>Generate</button>
      {n && <Result>{n}</Result>}
    </Panel>
  );
}

export function CoinFlip() {
  const [res, setRes] = useState('');
  return (
    <Panel>
      <button className="btn btn-primary" onClick={() => setRes(Math.random() < 0.5 ? 'Heads' : 'Tails')}>
        Flip coin
      </button>
      {res && <Result>{res}</Result>}
    </Panel>
  );
}

export function Stopwatch() {
  const [ms, setMs] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setMs((m) => m + 100), 100);
    return () => clearInterval(id);
  }, [running]);
  const s = Math.floor(ms / 1000);
  return (
    <Panel>
      <Result>
        {String(Math.floor(s / 60)).padStart(2, '0')}:{String(s % 60).padStart(2, '0')}.
        {String(ms % 1000).padStart(3, '0').slice(0, 2)}
      </Result>
      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn btn-primary" onClick={() => setRunning(!running)}>
          {running ? 'Pause' : 'Start'}
        </button>
        <button className="btn" onClick={() => { setRunning(false); setMs(0); }}>Reset</button>
      </div>
    </Panel>
  );
}

export function CountdownTimer() {
  const [secs, setSecs] = useState(60);
  const [left, setLeft] = useState(60);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    if (left <= 0) {
      setRunning(false);
      return;
    }
    const id = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(id);
  }, [running, left]);
  return (
    <Panel>
      <div className="grid-2">
        <Field label="Seconds"><input type="number" value={secs} onChange={(e) => setSecs(Number(e.target.value))} /></Field>
        <Field label="Remaining"><input readOnly value={left} /></Field>
      </div>
      <div className="row">
        <button className="btn btn-primary" onClick={() => { setLeft(secs); setRunning(true); }}>Start</button>
        <button className="btn" onClick={() => setRunning(false)}>Pause</button>
        <button className="btn" onClick={() => { setLeft(secs); setRunning(false); }}>Reset</button>
      </div>
    </Panel>
  );
}

const ZONES = ['UTC', 'America/New_York', 'Europe/London', 'Europe/Berlin', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney'];

export function TimeZoneConverter() {
  const [dt, setDt] = useState(new Date().toISOString().slice(0, 16));
  const [zone, setZone] = useState('UTC');
  const out = new Date(dt).toLocaleString('en-US', { timeZone: zone, dateStyle: 'medium', timeStyle: 'short' });
  return (
    <Panel>
      <div className="grid-2">
        <Field label="Date / time (local)">
          <input type="datetime-local" value={dt} onChange={(e) => setDt(e.target.value)} />
        </Field>
        <Field label="Target zone">
          <select value={zone} onChange={(e) => setZone(e.target.value)}>
            {ZONES.map((z) => <option key={z}>{z}</option>)}
          </select>
        </Field>
      </div>
      <Result>{out}</Result>
    </Panel>
  );
}

const UNIT_MAP = { km: 1000, m: 1, mi: 1609.34, ft: 0.3048, kg: 1, g: 0.001, lb: 0.453592 };

export function UnitConverter() {
  const [val, setVal] = useState(1);
  const [from, setFrom] = useState('km');
  const [to, setTo] = useState('mi');
  const out = (val * UNIT_MAP[from]) / UNIT_MAP[to];
  return (
    <Panel>
      <div className="grid-2">
        <Num label="Value" value={val} onChange={setVal} />
        <Field label="From">
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            {Object.keys(UNIT_MAP).map((u) => <option key={u}>{u}</option>)}
          </select>
        </Field>
        <Field label="To">
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            {Object.keys(UNIT_MAP).map((u) => <option key={u}>{u}</option>)}
          </select>
        </Field>
      </div>
      <Result>{val} {from} = {out.toFixed(6)} {to}</Result>
    </Panel>
  );
}

export function BinaryToDecimal() {
  const [bin, setBin] = useState('1010');
  const [dec, setDec] = useState('10');
  return (
    <Panel>
      <div className="grid-2">
        <Field label="Binary">
          <input
            value={bin}
            onChange={(e) => {
              setBin(e.target.value);
              setDec(/^[01]+$/.test(e.target.value) ? String(parseInt(e.target.value, 2)) : '');
            }}
          />
        </Field>
        <Field label="Decimal">
          <input
            value={dec}
            onChange={(e) => {
              setDec(e.target.value);
              setBin(/^\d+$/.test(e.target.value) ? Number(e.target.value).toString(2) : '');
            }}
          />
        </Field>
      </div>
    </Panel>
  );
}

export function QrScanner() {
  const [result, setResult] = useState('');
  const [err, setErr] = useState('');
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);

  const stop = () => {
    clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  };

  useEffect(() => () => stop(), []);

  const decodeImage = (file) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const d = ctx.getImageData(0, 0, c.width, c.height);
        const code = jsQR(d.data, d.width, d.height);
        resolve(code ? code.data : null);
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });

  const onFile = async (files) => {
    setErr('');
    setResult('');
    try {
      const data = await decodeImage(files[0]);
      setResult(data || 'No QR code found in the image.');
    } catch (e) {
      setErr(e.message);
    }
  };

  const start = async () => {
    setErr('');
    setResult('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setScanning(true);

      const canvas = document.createElement('canvas');
      timerRef.current = setInterval(() => {
        const v = videoRef.current;
        if (!v || v.readyState < 2) return;
        canvas.width = v.videoWidth;
        canvas.height = v.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(v, 0, 0);
        const d = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(d.data, d.width, d.height);
        if (code) {
          setResult(code.data);
          stop();
        }
      }, 350);
    } catch (e) {
      setErr('Camera error: ' + e.message);
    }
  };

  return (
    <Panel>
      <div className="row">
        <FileInput accept="image/*" onFiles={onFile} label="Upload QR image" />
        <button className="btn btn-primary" onClick={start} disabled={scanning}>
          {scanning ? 'Scanning…' : 'Use camera'}
        </button>
        {scanning && <button className="btn" onClick={stop}>Stop</button>}
      </div>
      <video
        ref={videoRef}
        playsInline
        muted
        style={{ display: scanning ? 'block' : 'none', width: '100%', borderRadius: 12, marginTop: 12, border: '1px solid #e2e8f0' }}
      />
      {err && <div className="error">{err}</div>}
      {result && (
        <>
          <Result>{result}</Result>
          <div className="row" style={{ marginTop: 10 }}>
            <CopyButton text={result} />
            {/^https?:\/\//i.test(result) && (
              <a className="btn" href={result} target="_blank" rel="noreferrer">Open link</a>
            )}
          </div>
        </>
      )}
    </Panel>
  );
}