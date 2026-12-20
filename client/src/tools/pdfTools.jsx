import { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Panel, FileInput, Result, Field, downloadBlob } from '../components/ui.jsx';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

export async function extractPdfText(file) {
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  let out = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    out += content.items.map((it) => it.str).join(' ') + '\n';
  }
  return out;
}

export async function textToPdfBytes(text) {
  const doc = await PDFDocument.create();
  let page = doc.addPage([595, 842]);
  const { width, height } = page.getSize();
  const font = await doc.embedFont('Helvetica');
  const size = 11;
  let y = height - 56;

  const lines = [];
  text.split('\n').forEach((line) => {
    let cur = '';
    line.split(' ').forEach((word) => {
      if ((cur + ' ' + word).length * size * 0.5 > width - 80) {
        lines.push(cur);
        cur = word;
      } else {
        cur = cur ? cur + ' ' + word : word;
      }
    });
    lines.push(cur);
  });

  lines.forEach((line) => {
    if (y < 56) {
      page = doc.addPage([595, 842]);
      y = height - 56;
    }
    page.drawText(line, { x: 40, y, size, font });
    y -= 16;
  });

  return doc.save();
}

export function PdfToWord() {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const onFiles = async (files) => {
    setBusy(true);
    try {
      setText(await extractPdfText(files[0]));
    } catch (e) {
      setText('Error: ' + e.message);
    }
    setBusy(false);
  };
  const doc = () => {
    const html = `<html><body>${text
      .split('\n')
      .map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`)
      .join('')}</body></html>`;
    downloadBlob('converted.doc', html, 'application/msword');
  };
  return (
    <Panel>
      <FileInput accept="application/pdf" onFiles={onFiles} label="Choose PDF" />
      {busy && <p className="muted">Extracting text…</p>}
      {text && (
        <>
          <Result>{text.slice(0, 3000)}</Result>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn btn-primary" onClick={doc}>Download .doc</button>
          </div>
        </>
      )}
    </Panel>
  );
}

export function JpgToPdf() {
  const [busy, setBusy] = useState(false);
  const onFiles = async (files) => {
    setBusy(true);
    try {
      const doc = await PDFDocument.create();
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        let img;
        if (file.type === 'image/png') img = await doc.embedPng(bytes);
        else img = await doc.embedJpg(bytes);
        const page = doc.addPage([img.width, img.height]);
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      }
      const pdfBytes = await doc.save();
      downloadBlob('images.pdf', pdfBytes, 'application/pdf');
    } catch (e) {
      alert('Error: ' + e.message);
    }
    setBusy(false);
  };
  return (
    <Panel>
      <FileInput accept="image/jpeg,image/png" multiple onFiles={onFiles} label="Choose images" />
      {busy && <p className="muted">Building PDF…</p>}
    </Panel>
  );
}

export function PdfCompressor() {
  const [busy, setBusy] = useState(false);
  const onFiles = async (files) => {
    setBusy(true);
    try {
      const doc = await PDFDocument.load(await files[0].arrayBuffer());
      const bytes = await doc.save({ useObjectStreams: true });
      downloadBlob('compressed.pdf', bytes, 'application/pdf');
    } catch (e) {
      alert('Error: ' + e.message);
    }
    setBusy(false);
  };
  return (
    <Panel>
      <p className="muted">Re-saves with object streams (best-effort compression).</p>
      <FileInput accept="application/pdf" onFiles={onFiles} label="Choose PDF" />
      {busy && <p className="muted">Compressing…</p>}
    </Panel>
  );
}

export function MergePdf() {
  const [busy, setBusy] = useState(false);
  const onFiles = async (files) => {
    setBusy(true);
    try {
      const out = await PDFDocument.create();
      for (const file of files) {
        const doc = await PDFDocument.load(await file.arrayBuffer());
        const pages = await out.copyPages(doc, doc.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      const bytes = await out.save();
      downloadBlob('merged.pdf', bytes, 'application/pdf');
    } catch (e) {
      alert('Error: ' + e.message);
    }
    setBusy(false);
  };
  return (
    <Panel>
      <FileInput accept="application/pdf" multiple onFiles={onFiles} label="Choose PDFs" />
      {busy && <p className="muted">Merging…</p>}
    </Panel>
  );
}

export function SplitPdf() {
  const [busy, setBusy] = useState(false);
  const onFiles = async (files) => {
    setBusy(true);
    try {
      const src = await PDFDocument.load(await files[0].arrayBuffer());
      for (let i = 0; i < src.getPageCount(); i++) {
        const out = await PDFDocument.create();
        const [page] = await out.copyPages(src, [i]);
        out.addPage(page);
        const bytes = await out.save();
        downloadBlob(`page-${i + 1}.pdf`, bytes, 'application/pdf');
      }
    } catch (e) {
      alert('Error: ' + e.message);
    }
    setBusy(false);
  };
  return (
    <Panel>
      <p className="muted">Downloads one PDF per page.</p>
      <FileInput accept="application/pdf" onFiles={onFiles} label="Choose PDF" />
      {busy && <p className="muted">Splitting…</p>}
    </Panel>
  );
}

export function WordToPdf() {
  const [text, setText] = useState('');
  const onFiles = async (files) => {
    const f = files[0];
    if (f.name.endsWith('.txt')) setText(await f.text());
    else {
      const html = await f.text();
      const div = document.createElement('div');
      div.innerHTML = html;
      setText(div.textContent || '');
    }
  };
  const make = async () => {
    const bytes = await textToPdfBytes(text);
    downloadBlob('converted.pdf', bytes, 'application/pdf');
  };
  return (
    <Panel>
      <p className="muted">Accepts .txt and HTML-based .doc files.</p>
      <FileInput accept=".txt,.doc,.html" onFiles={onFiles} label="Choose file" />
      <Field label="Or paste text">
        <textarea className="ta" rows={6} value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      <button className="btn btn-primary" onClick={make} disabled={!text}>Convert & download</button>
    </Panel>
  );
}

export function PdfToJpg() {
  const [busy, setBusy] = useState(false);
  const onFiles = async (files) => {
    setBusy(true);
    try {
      const buf = await files[0].arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.9));
        downloadBlob(`page-${i}.jpg`, blob, 'image/jpeg');
      }
    } catch (e) {
      alert('Error: ' + e.message);
    }
    setBusy(false);
  };
  return (
    <Panel>
      <p className="muted">Downloads one JPG per page.</p>
      <FileInput accept="application/pdf" onFiles={onFiles} label="Choose PDF" />
      {busy && <p className="muted">Rendering pages…</p>}
    </Panel>
  );
}

export function PdfRotator() {
  const [angle, setAngle] = useState(90);
  const onFiles = async (files) => {
    try {
      const doc = await PDFDocument.load(await files[0].arrayBuffer());
      doc.getPages().forEach((p) => p.setRotation(degrees(angle)));
      const bytes = await doc.save();
      downloadBlob('rotated.pdf', bytes, 'application/pdf');
    } catch (e) {
      alert('Error: ' + e.message);
    }
  };
  return (
    <Panel>
      <Field label="Rotation angle">
        <select value={angle} onChange={(e) => setAngle(Number(e.target.value))} style={{ maxWidth: 160 }}>
          <option value={90}>90°</option>
          <option value={180}>180°</option>
          <option value={270}>270°</option>
        </select>
      </Field>
      <FileInput accept="application/pdf" onFiles={onFiles} label="Choose PDF" />
    </Panel>
  );
}

export function PdfExtractor() {
  const [range, setRange] = useState('1-2');
  const onFiles = async (files) => {
    try {
      const src = await PDFDocument.load(await files[0].arrayBuffer());
      const indices = [];
      range.split(',').forEach((part) => {
        const [a, b] = part.trim().split('-').map(Number);
        if (b) for (let i = a; i <= b; i++) indices.push(i - 1);
        else if (a) indices.push(a - 1);
      });
      const out = await PDFDocument.create();
      const pages = await out.copyPages(
        src,
        indices.filter((i) => i >= 0 && i < src.getPageCount())
      );
      pages.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      downloadBlob('extracted.pdf', bytes, 'application/pdf');
    } catch (e) {
      alert('Error: ' + e.message);
    }
  };
  return (
    <Panel>
      <Field label="Pages (e.g. 1-2,5,7-9)">
        <input value={range} onChange={(e) => setRange(e.target.value)} />
      </Field>
      <FileInput accept="application/pdf" onFiles={onFiles} label="Choose PDF" />
    </Panel>
  );
}

export function PdfToText() {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const onFiles = async (files) => {
    setBusy(true);
    try {
      setText(await extractPdfText(files[0]));
    } catch (e) {
      setText('Error: ' + e.message);
    }
    setBusy(false);
  };
  return (
    <Panel>
      <FileInput accept="application/pdf" onFiles={onFiles} label="Choose PDF" />
      {busy && <p className="muted">Extracting…</p>}
      {text && <Result>{text}</Result>}
    </Panel>
  );
}