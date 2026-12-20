import { useEffect, useRef, useState } from 'react';
import { Panel, FileInput, Result, Field } from '../components/ui.jsx';

function useImage() {
  const [img, setImg] = useState(null);
  const [canvas, setCanvas] = useState(null);
  const onFiles = (files) => {
    const im = new Image();
    im.onload = () => {
      setImg(im);
      const c = document.createElement('canvas');
      c.width = im.naturalWidth;
      c.height = im.naturalHeight;
      c.getContext('2d').drawImage(im, 0, 0);
      setCanvas(c);
    };
    im.src = URL.createObjectURL(files[0]);
  };
  return { img, canvas, onFiles };
}

function Preview({ canvas }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && canvas) {
      ref.current.width = canvas.width;
      ref.current.height = canvas.height;
      ref.current.getContext('2d').drawImage(canvas, 0, 0);
    }
  }, [canvas]);
  return canvas ? <canvas ref={ref} /> : null;
}

export function ImageCompressor() {
  const { canvas, onFiles } = useImage();
  const [q, setQ] = useState(0.75);
  const [url, setUrl] = useState('');
  const run = () => {
    if (!canvas) return;
    canvas.toBlob((b) => b && setUrl(URL.createObjectURL(b)), 'image/jpeg', q);
  };
  return (
    <Panel>
      <FileInput accept="image/*" onFiles={onFiles} label="Choose image" />
      <Field label={`Quality: ${Math.round(q * 100)}%`}>
        <input type="range" min="0.1" max="1" step="0.05" value={q} onChange={(e) => setQ(Number(e.target.value))} />
      </Field>
      <button className="btn btn-primary" onClick={run} disabled={!canvas}>Compress</button>
      <Preview canvas={canvas} />
      {url && (
        <>
          <img className="preview" src={url} alt="compressed" />
          <div className="row" style={{ marginTop: 10 }}>
            <a className="btn" href={url} download="compressed.jpg">Download JPG</a>
          </div>
        </>
      )}
    </Panel>
  );
}

export function ImageResizer() {
  const { img, canvas, onFiles } = useImage();
  const [w, setW] = useState(800);
  const [h, setH] = useState(600);
  useEffect(() => {
    if (img) {
      setW(img.naturalWidth);
      setH(img.naturalHeight);
    }
  }, [img]);
  const run = () => {
    if (!canvas) return;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d').drawImage(canvas, 0, 0, w, h);
    c.toBlob((b) => {
      if (!b) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = 'resized.png';
      a.click();
    });
  };
  return (
    <Panel>
      <FileInput accept="image/*" onFiles={onFiles} label="Choose image" />
      <div className="grid-2">
        <Field label="Width"><input type="number" value={w} onChange={(e) => setW(Number(e.target.value))} /></Field>
        <Field label="Height"><input type="number" value={h} onChange={(e) => setH(Number(e.target.value))} /></Field>
      </div>
      <button className="btn btn-primary" onClick={run} disabled={!canvas}>Resize & download</button>
      <Preview canvas={canvas} />
    </Panel>
  );
}

export function BackgroundRemover() {
  const { canvas, onFiles } = useImage();
  const [tol, setTol] = useState(40);
  const [url, setUrl] = useState('');

  const run = () => {
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    const ctx = canvas.getContext('2d');
    const src = ctx.getImageData(0, 0, w, h);
    const data = src.data;
    const r0 = data[0];
    const g0 = data[1];
    const b0 = data[2];
    const visited = new Uint8Array(w * h);
    const stack = [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]];
    const match = (i) => {
      const dr = data[i] - r0;
      const dg = data[i + 1] - g0;
      const db = data[i + 2] - b0;
      return Math.sqrt(dr * dr + dg * dg + db * db) < tol;
    };
    while (stack.length) {
      const [x, y] = stack.pop();
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const p = y * w + x;
      if (visited[p]) continue;
      visited[p] = 1;
      const i = p * 4;
      if (!match(i)) continue;
      data[i + 3] = 0;
      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    out.getContext('2d').putImageData(src, 0, 0);
    out.toBlob((b) => b && setUrl(URL.createObjectURL(b)), 'image/png');
  };

  return (
    <Panel>
      <FileInput accept="image/*" onFiles={onFiles} label="Choose image" />
      <Field label={`Tolerance: ${tol}`}>
        <input type="range" min="5" max="120" value={tol} onChange={(e) => setTol(Number(e.target.value))} />
      </Field>
      <button className="btn btn-primary" onClick={run} disabled={!canvas}>Remove background</button>
      <Preview canvas={canvas} />
      {url && (
        <>
          <img className="preview" src={url} alt="result" />
          <div className="row" style={{ marginTop: 10 }}>
            <a className="btn" href={url} download="no-bg.png">Download PNG</a>
          </div>
        </>
      )}
    </Panel>
  );
}

function ConvertImage({ accept, toType, filename, fillWhite = false }) {
  const { canvas, onFiles } = useImage();
  const run = () => {
    if (!canvas) return;
    let c = canvas;
    if (fillWhite) {
      c = document.createElement('canvas');
      c.width = canvas.width;
      c.height = canvas.height;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(canvas, 0, 0);
    }
    c.toBlob((b) => {
      if (!b) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = filename;
      a.click();
    }, toType);
  };
  return (
    <Panel>
      <FileInput accept={accept} onFiles={onFiles} label="Choose image" />
      <button className="btn btn-primary" onClick={run} disabled={!canvas}>Convert & download</button>
      <Preview canvas={canvas} />
    </Panel>
  );
}

export const PngToJpg = () => <ConvertImage accept="image/png" toType="image/jpeg" filename="converted.jpg" fillWhite />;
export const JpgToPng = () => <ConvertImage accept="image/jpeg" toType="image/png" filename="converted.png" />;
export const WebpToJpg = () => <ConvertImage accept="image/webp" toType="image/jpeg" filename="converted.jpg" />;

export function ImageCropper() {
  const { canvas, onFiles } = useImage();
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [w, setW] = useState(200);
  const [h, setH] = useState(200);
  const run = () => {
    if (!canvas) return;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d').drawImage(canvas, x, y, w, h, 0, 0, w, h);
    c.toBlob((b) => {
      if (!b) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = 'cropped.png';
      a.click();
    });
  };
  return (
    <Panel>
      <FileInput accept="image/*" onFiles={onFiles} label="Choose image" />
      <div className="grid-2">
        <Field label="X"><input type="number" value={x} onChange={(e) => setX(Number(e.target.value))} /></Field>
        <Field label="Y"><input type="number" value={y} onChange={(e) => setY(Number(e.target.value))} /></Field>
        <Field label="Width"><input type="number" value={w} onChange={(e) => setW(Number(e.target.value))} /></Field>
        <Field label="Height"><input type="number" value={h} onChange={(e) => setH(Number(e.target.value))} /></Field>
      </div>
      <button className="btn btn-primary" onClick={run} disabled={!canvas}>Crop & download</button>
      <Preview canvas={canvas} />
    </Panel>
  );
}

export function PassportPhoto() {
  const { canvas, onFiles } = useImage();
  const run = () => {
    if (!canvas) return;
    const c = document.createElement('canvas');
    c.width = 413;
    c.height = 531;
    c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height);
    c.toBlob((b) => {
      if (!b) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = 'passport-photo.png';
      a.click();
    });
  };
  return (
    <Panel>
      <p className="muted">Outputs 35×45 mm at 300 DPI (413×531 px).</p>
      <FileInput accept="image/*" onFiles={onFiles} label="Choose photo" />
      <button className="btn btn-primary" onClick={run} disabled={!canvas}>Generate passport photo</button>
      <Preview canvas={canvas} />
    </Panel>
  );
}

export function ImageToText() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const run = async () => {
    if (!file) return;
    setBusy(true);
    setErr('');
    setText('');
    try {
      const T = await import('tesseract.js');
      const worker = await T.createWorker('eng');
      const { data } = await worker.recognize(file);
      setText(data.text?.trim() || '(no text found)');
      await worker.terminate();
    } catch (e) {
      setErr('OCR failed: ' + e.message);
    }
    setBusy(false);
  };

  return (
    <Panel>
      <FileInput accept="image/*" onFiles={(f) => setFile(f[0])} label="Choose image" />
      {file && <p className="muted">Selected: {file.name}</p>}
      <button className="btn btn-primary" onClick={run} disabled={!file || busy}>
        {busy ? 'Reading…' : 'Extract text'}
      </button>
      {err && <div className="error">{err}</div>}
      {text && <Result>{text}</Result>}
    </Panel>
  );
}

export function ImageUpscaler() {
  const { canvas, onFiles } = useImage();
  const [factor, setFactor] = useState(2);
  const run = () => {
    if (!canvas) return;
    const c = document.createElement('canvas');
    c.width = canvas.width * factor;
    c.height = canvas.height * factor;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, 0, 0, c.width, c.height);
    c.toBlob((b) => {
      if (!b) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = 'upscaled.png';
      a.click();
    });
  };
  return (
    <Panel>
      <FileInput accept="image/*" onFiles={onFiles} label="Choose image" />
      <Field label={`Scale factor: ${factor}x`}>
        <input type="range" min="1" max="4" step="1" value={factor} onChange={(e) => setFactor(Number(e.target.value))} />
      </Field>
      <button className="btn btn-primary" onClick={run} disabled={!canvas}>Upscale & download</button>
      <Preview canvas={canvas} />
    </Panel>
  );
}