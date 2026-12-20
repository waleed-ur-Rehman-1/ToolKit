import { useState } from 'react';
import JSZip from 'jszip';
import heic2any from 'heic2any';
import { PDFDocument } from 'pdf-lib';
import { Panel, Field, Result, FileInput, downloadBlob } from '../components/ui.jsx';
import { extractPdfText, textToPdfBytes } from './pdfTools.jsx';

function loadImg(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

const blobToBase64 = (blob) =>
  new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.readAsDataURL(blob);
  });

function pngsToIco(pngs) {
  const count = pngs.length;
  const header = new ArrayBuffer(6 + 16 * count);
  const dv = new DataView(header);
  dv.setUint16(0, 0, true);
  dv.setUint16(2, 1, true);
  dv.setUint16(4, count, true);
  let offset = 6 + 16 * count;
  const chunks = [];
  pngs.forEach((p, i) => {
    const base = 6 + i * 16;
    dv.setUint8(base, p.size >= 256 ? 0 : p.size);
    dv.setUint8(base + 1, p.size >= 256 ? 0 : p.size);
    dv.setUint8(base + 2, 0);
    dv.setUint8(base + 3, 0);
    dv.setUint16(base + 4, 1, true);
    dv.setUint16(base + 6, 32, true);
    dv.setUint32(base + 8, p.buffer.byteLength, true);
    dv.setUint32(base + 12, offset, true);
    offset += p.buffer.byteLength;
    chunks.push(new Uint8Array(p.buffer));
  });
  return new Blob([new Uint8Array(header), ...chunks], { type: 'image/x-icon' });
}

export function FaviconGenerator() {
  const [file, setFile] = useState(null);
  const [icons, setIcons] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const SIZES = [16, 32, 48, 64, 128, 180, 192, 512];

  const generate = async () => {
    if (!file) return;
    setBusy(true);
    setErr('');
    setIcons([]);
    try {
      const img = await loadImg(file);
      const out = [];
      for (const size of SIZES) {
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        const scale = Math.min(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
        out.push({ size, blob, buffer: await blob.arrayBuffer(), url: URL.createObjectURL(blob) });
      }
      setIcons(out);
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  const downloadZip = async () => {
    if (!icons.length) return;
    const zip = new JSZip();
    icons.forEach((ic) => zip.file(`favicon-${ic.size}x${ic.size}.png`, ic.blob));
    const icoIcons = icons.filter((ic) => [16, 32, 48, 64, 128].includes(ic.size));
    zip.file('favicon.ico', pngsToIco(icoIcons));
    const png64 = icons.find((ic) => ic.size === 64) || icons[0];
    const b64 = await blobToBase64(png64.blob);
    zip.file(
      'favicon.svg',
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><image width="64" height="64" href="data:image/png;base64,${b64}"/></svg>`
    );
    zip.file(
      'site.webmanifest',
      JSON.stringify(
        {
          name: 'My Site',
          icons: icons
            .filter((ic) => [180, 192, 512].includes(ic.size))
            .map((ic) => ({ src: `/favicon-${ic.size}x${ic.size}.png`, sizes: `${ic.size}x${ic.size}`, type: 'image/png' })),
        },
        null,
        2
      )
    );
    zip.file(
      'snippet.html',
      `<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">\n<link rel="manifest" href="/site.webmanifest">`
    );
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob('favicons.zip', blob);
  };

  return (
    <Panel>
      <FileInput accept="image/*" onFiles={(f) => setFile(f[0])} label="Choose source image" />
      <div className="row" style={{ marginTop: 10 }}>
        <button className="btn btn-primary" onClick={generate} disabled={!file || busy}>{busy ? 'Generating…' : 'Generate icons'}</button>
        <button className="btn" onClick={downloadZip} disabled={!icons.length}>Download ZIP</button>
      </div>
      {err && <div className="error">{err}</div>}
      {icons.length > 0 && (
        <div className="row" style={{ marginTop: 14 }}>
          {icons.map((ic) => (
            <div key={ic.size} style={{ textAlign: 'center' }}>
              <img src={ic.url} alt={ic.size} style={{ width: 48, height: 48, border: '1px solid #e2e8f0', borderRadius: 8, background: '#fff' }} />
              <div className="muted">{ic.size}px</div>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}

export function HeicToJpg() {
  const [files, setFiles] = useState([]);
  const [q, setQ] = useState(0.9);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [preview, setPreview] = useState('');
  const [zipUrl, setZipUrl] = useState('');

  const run = async () => {
    if (!files.length) return;
    setBusy(true);
    setErr('');
    setZipUrl('');
    try {
      const zip = new JSZip();
      let first = '';
      for (const f of files) {
        const out = await heic2any({ blob: f, toType: 'image/jpeg', quality: q });
        const blob = Array.isArray(out) ? out[0] : out;
        zip.file(f.name.replace(/\.[^.]+$/, '') + '.jpg', blob);
        if (!first) first = URL.createObjectURL(blob);
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      setZipUrl(URL.createObjectURL(zipBlob));
      setPreview(first);
    } catch (e) {
      setErr('Conversion failed: ' + e.message);
    }
    setBusy(false);
  };

  return (
    <Panel>
      <FileInput accept=".heic,.heif,image/heic,image/heif" multiple onFiles={setFiles} label="Choose HEIC photos" />
      <Field label={`Quality: ${Math.round(q * 100)}%`}>
        <input type="range" min="0.5" max="1" step="0.05" value={q} onChange={(e) => setQ(Number(e.target.value))} />
      </Field>
      <button className="btn btn-primary" onClick={run} disabled={!files.length || busy}>{busy ? 'Converting…' : 'Convert to JPG'}</button>
      {err && <div className="error">{err}</div>}
      {preview && <img className="preview" src={preview} alt="converted" />}
      {zipUrl && (
        <div className="row" style={{ marginTop: 10 }}>
          <a className="btn" href={zipUrl} download="heic-to-jpg.zip">Download ZIP</a>
        </div>
      )}
    </Panel>
  );
}

export function MetadataCleaner() {
  const [file, setFile] = useState(null);
  const [info, setInfo] = useState('');
  const [hasMeta, setHasMeta] = useState(false);
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);

  const onFiles = async (files) => {
    const f = files[0];
    setFile(f);
    setOut('');
    const buf = await f.arrayBuffer();
    const text = new TextDecoder('latin1').decode(buf.slice(0, Math.min(buf.byteLength, 500000)));
    setHasMeta(/Exif|GPS/.test(text));
    setInfo(`${f.name} · ${(f.size / 1024).toFixed(1)} KB`);
  };

  const clean = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const img = await loadImg(file);
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      const isPng = file.type === 'image/png';
      const blob = await new Promise((r) => c.toBlob(r, isPng ? 'image/png' : 'image/jpeg', 0.92));
      const name = 'clean-' + file.name.replace(/\.[^.]+$/, '') + (isPng ? '.png' : '.jpg');
      downloadBlob(name, blob);
      setOut(`${(blob.size / 1024).toFixed(1)} KB`);
    } catch (e) {
      setOut('Error: ' + e.message);
    }
    setBusy(false);
  };

  return (
    <Panel>
      <FileInput accept="image/*" onFiles={onFiles} label="Choose image" />
      {info && (
        <Result>
          {`File: ${info}\nMetadata detected: ${hasMeta ? 'yes (EXIF/GPS markers found)' : 'none found in scanned portion'}\nRe-encoding removes EXIF, GPS, IPTC and XMP metadata.`}
          {out ? `\nCleaned size: ${out}` : ''}
        </Result>
      )}
      <button className="btn btn-primary" onClick={clean} disabled={!file || busy}>{busy ? 'Cleaning…' : 'Strip metadata & download'}</button>
    </Panel>
  );
}

export function VideoCompressor() {
  const [file, setFile] = useState(null);
  const [bitrate, setBitrate] = useState(1000000);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [outUrl, setOutUrl] = useState('');
  const [info, setInfo] = useState('');

  const run = async () => {
    if (!file) return;
    setBusy(true);
    setErr('');
    setOutUrl('');
    setInfo('');
    try {
      const video = document.createElement('video');
      video.src = URL.createObjectURL(file);
      video.playsInline = true;
      await new Promise((res, rej) => {
        video.onloadedmetadata = res;
        video.onerror = () => rej(new Error('Cannot load video'));
      });
      if (typeof video.captureStream !== 'function') {
        throw new Error('captureStream not supported in this browser');
      }
      const stream = video.captureStream();
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
        ? 'video/webm;codecs=vp8,opus'
        : 'video/webm';
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: bitrate });
      const chunks = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const done = new Promise((res) => { rec.onstop = res; });
      rec.start();
      await video.play();
      await new Promise((res) => { video.onended = res; });
      rec.stop();
      await done;
      const blob = new Blob(chunks, { type: mime });
      setOutUrl(URL.createObjectURL(blob));
      setInfo(`Original: ${(file.size / 1024 / 1024).toFixed(2)} MB · Output: ${(blob.size / 1024 / 1024).toFixed(2)} MB (WebM)`);
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  return (
    <Panel>
      <p className="muted">100% local. Output is WebM (browser limitation). Keep videos short.</p>
      <FileInput accept="video/*" onFiles={(f) => setFile(f[0])} label="Choose video" />
      <Field label={`Video bitrate: ${Math.round(bitrate / 1000)} kbps`}>
        <input type="range" min="300000" max="4000000" step="100000" value={bitrate} onChange={(e) => setBitrate(Number(e.target.value))} />
      </Field>
      <button className="btn btn-primary" onClick={run} disabled={!file || busy}>{busy ? 'Compressing…' : 'Compress video'}</button>
      {err && <div className="error">{err}</div>}
      {info && <Result>{info}</Result>}
      {outUrl && (
        <div style={{ marginTop: 12 }}>
          <video src={outUrl} controls style={{ width: '100%', borderRadius: 12, border: '1px solid #e2e8f0' }} />
          <div className="row" style={{ marginTop: 10 }}>
            <a className="btn" href={outUrl} download="compressed.webm">Download WebM</a>
          </div>
        </div>
      )}
    </Panel>
  );
}

export function AllInOneConverter() {
  const [file, setFile] = useState(null);
  const [kind, setKind] = useState('');
  const [target, setTarget] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const onFiles = (files) => {
    const f = files[0];
    setFile(f);
    setErr('');
    setMsg('');
    let k = '';
    if (f.type.startsWith('image/')) k = 'image';
    else if (f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')) k = 'pdf';
    else if (f.type.startsWith('text/') || /\.(txt|html|htm)$/i.test(f.name)) k = 'text';
    else {
      setKind('');
      setTarget('');
      setErr('Unsupported file type for local conversion.');
      return;
    }
    setKind(k);
    setTarget(k === 'image' ? 'png' : k === 'pdf' ? 'txt' : 'pdf');
  };

  const convert = async () => {
    if (!file || !target) return;
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      if (kind === 'image') {
        const img = await loadImg(file);
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext('2d');
        if (target === 'pdf') {
          c.toBlob(async (b) => {
            if (!b) return;
            const pdf = await PDFDocument.create();
            const png = await pdf.embedPng(new Uint8Array(await b.arrayBuffer()));
            const page = pdf.addPage([png.width, png.height]);
            page.drawImage(png, { x: 0, y: 0, width: png.width, height: png.height });
            downloadBlob('converted.pdf', await pdf.save(), 'application/pdf');
            setMsg('Converted to PDF.');
            setBusy(false);
          }, 'image/png');
          return;
        }
        ctx.drawImage(img, 0, 0);
        const mime = target === 'jpg' ? 'image/jpeg' : target === 'webp' ? 'image/webp' : 'image/png';
        c.toBlob((b) => {
          if (!b) return;
          downloadBlob(`converted.${target}`, b, mime);
          setMsg(`Converted to ${target.toUpperCase()}.`);
          setBusy(false);
        }, mime, 0.92);
        return;
      }

      if (kind === 'pdf' && target === 'txt') {
        const text = await extractPdfText(file);
        downloadBlob('converted.txt', text, 'text/plain');
        setMsg('Extracted PDF text.');
      } else if (kind === 'text' && target === 'pdf') {
        const text = await file.text();
        const bytes = await textToPdfBytes(text);
        downloadBlob('converted.pdf', bytes, 'application/pdf');
        setMsg('Converted to PDF.');
      } else {
        setErr('Unsupported conversion combination.');
      }
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  return (
    <Panel>
      <p className="muted">Local conversions: image → PNG/JPG/WebP/PDF, PDF → TXT, TXT/HTML → PDF.</p>
      <FileInput accept=".pdf,.txt,.html,.htm,image/*" onFiles={onFiles} label="Choose file" />
      {kind && (
        <Field label="Target format">
          <select value={target} onChange={(e) => setTarget(e.target.value)} style={{ maxWidth: 200 }}>
            {kind === 'image' && (
              <>
                <option value="png">PNG</option>
                <option value="jpg">JPG</option>
                <option value="webp">WebP</option>
                <option value="pdf">PDF</option>
              </>
            )}
            {kind === 'pdf' && <option value="txt">TXT</option>}
            {kind === 'text' && <option value="pdf">PDF</option>}
          </select>
        </Field>
      )}
      <button className="btn btn-primary" onClick={convert} disabled={!file || !target || busy}>{busy ? 'Converting…' : 'Convert & download'}</button>
      {err && <div className="error">{err}</div>}
      {msg && <Result>{msg}</Result>}
    </Panel>
  );
}