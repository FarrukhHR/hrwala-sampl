import { useRef, useState, type PointerEvent } from "react";
import "./square-image-editor.css";

type Props = {
  src: string;
  name: string;
  onClose: () => void;
  onSave: (file: File) => Promise<void> | void;
};

export default function SquareImageEditor({ src, name, onClose, onSave }: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [natural, setNatural] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [size, setSize] = useState(320);

  const base = natural.width && natural.height ? Math.max(size / natural.width, size / natural.height) : 1;
  const imageWidth = natural.width * base * zoom;
  const imageHeight = natural.height * base * zoom;
  const left = Math.min(0, Math.max(size - imageWidth, offset.x));
  const top = Math.min(0, Math.max(size - imageHeight, offset.y));

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (!natural.width) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, left, top };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    setOffset({
      x: Math.min(0, Math.max(size - imageWidth, drag.current.left + event.clientX - drag.current.x)),
      y: Math.min(0, Math.max(size - imageHeight, drag.current.top + event.clientY - drag.current.y)),
    });
  }

  function stopDrag() { drag.current = null; }

  async function saveCrop() {
    const image = viewport.current?.querySelector("img");
    if (!image || !natural.width || saving) return;
    setSaving(true);
    setError("");
    try {
      const output = 1000;
      const scale = base * zoom;
      const sx = Math.max(0, -left / scale);
      const sy = Math.max(0, -top / scale);
      const sourceSide = size / scale;
      const canvas = document.createElement("canvas");
      canvas.width = output;
      canvas.height = output;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image editing is unavailable in this browser.");
      context.drawImage(image, sx, sy, sourceSide, sourceSide, 0, 0, output, output);
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(file => file ? resolve(file) : reject(new Error("The crop could not be saved.")), "image/jpeg", 0.92),
      );
      await onSave(new File([blob], `${name.replace(/\.[^.]+$/, "") || "profile-image"}.jpg`, { type: "image/jpeg" }));
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The crop could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="square-image-editor-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !saving) onClose(); }}>
      <section className="square-image-editor" role="dialog" aria-modal="true" aria-labelledby="square-image-editor-title">
        <header>
          <div><h2 id="square-image-editor-title">Adjust image</h2><p>Drag to position, then set the 1:1 crop.</p></div>
          <button type="button" className="square-image-editor-close" aria-label="Close image editor" disabled={saving} onClick={onClose}>×</button>
        </header>
        <div
          ref={viewport}
          className="square-image-editor-crop"
          onPointerDown={beginDrag}
          onPointerMove={moveDrag}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          style={{ width: size, height: size }}
        >
          <img
            src={src}
            alt="Image crop preview"
            draggable={false}
            onLoad={event => {
              const image = event.currentTarget;
              setNatural({ width: image.naturalWidth, height: image.naturalHeight });
              const measured = Math.min(420, Math.max(240, Math.floor(window.innerWidth * 0.78)));
              setSize(measured);
              const initialScale = Math.max(measured / image.naturalWidth, measured / image.naturalHeight);
              setOffset({
                x: (measured - image.naturalWidth * initialScale) / 2,
                y: (measured - image.naturalHeight * initialScale) / 2,
              });
            }}
            style={{ width: imageWidth, height: imageHeight, left, top }}
          />
          <span className="square-image-editor-frame" aria-hidden="true" />
        </div>
        <label className="square-image-editor-zoom">Zoom
          <input aria-label="Zoom crop" type="range" min="1" max="3" step="0.01" value={zoom} onChange={event => {
            const value = Number(event.target.value);
            const oldWidth = natural.width * base * zoom;
            const oldHeight = natural.height * base * zoom;
            const oldLeft = Math.min(0, Math.max(size - oldWidth, offset.x));
            const oldTop = Math.min(0, Math.max(size - oldHeight, offset.y));
            const nextWidth = natural.width * base * value;
            const nextHeight = natural.height * base * value;
            setZoom(value);
            setOffset({
              x: Math.min(0, Math.max(size - nextWidth, oldLeft + (oldWidth - nextWidth) / 2)),
              y: Math.min(0, Math.max(size - nextHeight, oldTop + (oldHeight - nextHeight) / 2)),
            });
          }} />
        </label>
        {error && <p className="square-image-editor-error" role="alert">{error}</p>}
        <footer>
          <button type="button" className="square-image-editor-cancel" disabled={saving} onClick={onClose}>Cancel</button>
          <button type="button" className="square-image-editor-save" disabled={!natural.width || saving} onClick={() => void saveCrop()}>{saving ? "Saving…" : "Save crop"}</button>
        </footer>
      </section>
    </div>
  );
}
