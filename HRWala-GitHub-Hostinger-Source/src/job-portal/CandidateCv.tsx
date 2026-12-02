import { useEffect, useRef, useState } from 'react';
import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { readCandidateCv, saveCandidateCv } from './candidate-cv-storage';
import './candidate-cv.css';

GlobalWorkerOptions.workerSrc = pdfWorker;

export default function CandidateCv({ owner }: { owner: string }) {
  const [file, setFile] = useState<File>();
  const [fileUrl, setFileUrl] = useState('');
  const [busy, setBusy] = useState(true);
  const [notice, setNotice] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const previewCanvas = useRef<HTMLCanvasElement>(null);
  const [previewError, setPreviewError] = useState('');

  useEffect(() => {
    let active = true;
    setFile(undefined);
    setBusy(true);
    readCandidateCv(owner).then(saved => { if (active) setFile(saved); })
      .catch(() => { if (active) setNotice('Your saved CV could not be loaded. Please try again.'); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [owner]);
  useEffect(() => {
    if (!file) { setFileUrl(''); return; }
    const url = URL.createObjectURL(file);
    setFileUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useEffect(() => {
    if (!file || !/\.(pdf)$/i.test(file.name) || !previewCanvas.current) {
      setPreviewError('');
      return;
    }
    let cancelled = false;
    setPreviewError('');
    void file.arrayBuffer().then(data => getDocument({ data }).promise)
      .then(pdf => pdf.getPage(1))
      .then(page => {
        if (cancelled) return;
        const canvas = previewCanvas.current;
        if (!canvas) return;
        const containerWidth = canvas.parentElement?.clientWidth || 900;
        const base = page.getViewport({ scale: 1 });
        const scale = Math.min(1.5, Math.max(0.65, (containerWidth - 24) / base.width));
        const viewport = page.getViewport({ scale });
        const outputScale = Math.min(window.devicePixelRatio || 1, 2);
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas unavailable');
        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;
        context.setTransform(outputScale, 0, 0, outputScale, 0, 0);
        return page.render({ canvasContext: context, canvas, viewport }).promise;
      })
      .catch(() => { if (!cancelled) setPreviewError('Preview unavailable. You can still download this CV.'); });
    return () => { cancelled = true; };
  }, [file]);

  async function upload(next?: File) {
    if (!next || busy) return;
    setNotice('');
    if (!/\.(pdf|doc|docx)$/i.test(next.name)) {
      setNotice('Choose a PDF or Word file (.pdf, .doc or .docx).'); return;
    }
    if (!next.size || next.size > 6 * 1024 * 1024) {
      setNotice('Choose a non-empty file no larger than 6 MB.'); return;
    }
    if (!owner) { setNotice('Add your email address to your profile before uploading a CV.'); return; }
    setBusy(true);
    try { await saveCandidateCv(owner, next); setFile(next); setNotice('Your CV has been saved on this device.'); }
    catch { setNotice('Your CV could not be saved. Please try again.'); }
    finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true);
    try { await saveCandidateCv(owner); setFile(undefined); setNotice('Your CV has been removed from this device.'); }
    catch { setNotice('Your CV could not be removed. Please try again.'); }
    finally { setBusy(false); }
  }

  return <section className="candidate-cv" aria-labelledby="candidate-cv-title" data-node-id="745:1880">
    <h2 id="candidate-cv-title">My CV</h2>
    <div className="candidate-cv-options">
      <section className="candidate-cv-option candidate-cv-upload-option" aria-labelledby="candidate-cv-upload-title">
        <h3 id="candidate-cv-upload-title">Upload your CV</h3>
        <p>Choose a PDF or Word file from your device.</p>
        <label className={`candidate-cv-upload${busy ? ' is-busy' : ''}`}>
          <input ref={fileInput} type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" disabled={busy} aria-label="Upload CV" onChange={event => { const selected = event.target.files?.[0]; event.target.value = ''; void upload(selected); }} />
          <img src="/assets/portal-account/cv-upload.svg" alt="" />
          <strong>{busy ? 'Please wait…' : 'Upload CV'}</strong>
          <small>Max upload size: 6 MB</small>
        </label>
      </section>
      <section className="candidate-cv-option candidate-cv-builder-option" aria-labelledby="candidate-cv-builder-title">
        <h3 id="candidate-cv-builder-title">HRwala GPT CV</h3>
        <p>Start with your profile and edit the details.</p>
        <button type="button" onClick={() => setNotice('HRwala CV builder is coming soon. You can upload your CV now.')}>Create your CV with HRwala</button>
      </section>
    </div>
    <section className="candidate-cv-state" aria-label="Saved CV" aria-busy={busy}>
      {file ? <>
        <h3>Your CV</h3>
        <p className="candidate-cv-filename">{file.name}</p>
        <p>{(file.size / 1024 / 1024).toFixed(2)} MB · Saved on this device</p>
        {file.type === 'application/pdf' || /\.pdf$/i.test(file.name) ? (
          <div className="candidate-cv-preview">
            <canvas ref={previewCanvas} aria-label="CV first page preview" />
            {previewError && <p className="candidate-cv-preview-error">{previewError}</p>}
          </div>
        ) : null}
        <div className="candidate-cv-file-actions">
          <a href={fileUrl} download={file.name}>Download CV</a>
          <button type="button" disabled={busy} onClick={() => fileInput.current?.click()}>Change</button>
          <button type="button" disabled={busy} onClick={() => void remove()}>Remove</button>
        </div>
      </> : <><h3>No CV added yet</h3><p>Add a CV so it’s ready when you apply for a job.</p></>}
    </section>
    {notice && <p className="candidate-cv-notice" role="status">{notice}</p>}
  </section>;
}
