import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  clamp,
  detectPortraitFace,
  initialSquareCrop,
  zoomSquareCrop,
  type SquareCrop,
} from "./square-crop";
import "./square-image-editor.css";
type Props = {
  src: string;
  name: string;
  onClose: () => void;
  onSave: (file: File) => Promise<void> | void;
  portrait?: boolean;
};
export default function SquareImageEditor({ src, name, onClose, onSave, portrait = true }: Props) {
  const viewport = useRef<HTMLDivElement>(null),
    image = useRef<HTMLImageElement>(null);
  const drag = useRef<{ x: number; y: number; crop: SquareCrop; ratio: number } | null>(null),
    edited = useRef(false),
    version = useRef(0);
  const [natural, setNatural] = useState({ width: 0, height: 0 }),
    [crop, setCrop] = useState<SquareCrop>({ x: 0, y: 0, side: 1 }),
    [size, setSize] = useState(320);
  const [saving, setSaving] = useState(false),
    [framing, setFraming] = useState(false),
    [error, setError] = useState("");
  const zoom = natural.width ? Math.min(natural.width, natural.height) / crop.side : 1,
    scale = size / crop.side;
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const resize = () => setSize(element.clientWidth);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => {
      observer.disconnect();
      version.current++;
    };
  }, []);
  async function autoFrame(force = false) {
    const source = image.current;
    if (!source?.naturalWidth) return;
    const request = ++version.current,
      width = source.naturalWidth,
      height = source.naturalHeight;
    setNatural({ width, height });
    if (force) edited.current = false;
    setFraming(portrait);
    setCrop(initialSquareCrop(width, height, undefined, portrait));
    const face = portrait ? await detectPortraitFace(source) : undefined;
    if (request !== version.current) return;
    if (!edited.current) setCrop(initialSquareCrop(width, height, face, portrait));
    setFraming(false);
  }
  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (!natural.width || saving || event.button !== 0) return;
    event.preventDefault();
    edited.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      crop,
      ratio: crop.side / event.currentTarget.getBoundingClientRect().width,
    };
  }
  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start) return;
    setCrop({
      ...start.crop,
      x: clamp(
        start.crop.x - (event.clientX - start.x) * start.ratio,
        0,
        natural.width - start.crop.side,
      ),
      y: clamp(
        start.crop.y - (event.clientY - start.y) * start.ratio,
        0,
        natural.height - start.crop.side,
      ),
    });
  }
  function position(axis: "x" | "y", value: number) {
    edited.current = true;
    setCrop((current) => ({
      ...current,
      [axis]:
        (value / 100) * Math.max(0, (axis === "x" ? natural.width : natural.height) - current.side),
    }));
  }
  async function saveCrop() {
    if (!image.current || !natural.width || saving) return;
    setSaving(true);
    setError("");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = Math.min(1200, Math.round(crop.side));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image editing is unavailable in this browser.");
      context.drawImage(
        image.current,
        crop.x,
        crop.y,
        crop.side,
        crop.side,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (result) =>
            result ? resolve(result) : reject(new Error("The crop could not be saved.")),
          "image/jpeg",
          0.92,
        ),
      );
      await onSave(
        new File([blob], `${name.replace(/\.[^.]+$/, "") || "profile-image"}.jpg`, {
          type: "image/jpeg",
        }),
      );
      onClose();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "The crop could not be saved. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <div
      className="square-image-editor-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        className="square-image-editor"
        role="dialog"
        aria-modal="true"
        aria-labelledby="square-image-editor-title"
        onKeyDown={(event) => {
          if (event.key === "Escape" && !saving) {
            event.stopPropagation();
            onClose();
          }
        }}
      >
        <header>
          <div>
            <h2 id="square-image-editor-title">Adjust image</h2>
            <p>Drag the photo or use the position controls to adjust your square crop.</p>
          </div>
          <button
            type="button"
            className="square-image-editor-close"
            aria-label="Close image editor"
            disabled={saving}
            onClick={onClose}
          >
            ×
          </button>
        </header>
        <div
          ref={viewport}
          className="square-image-editor-crop"
          onPointerDown={beginDrag}
          onPointerMove={moveDrag}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
        >
          <img
            ref={image}
            src={src}
            alt="Image crop preview"
            draggable={false}
            onLoad={() => void autoFrame()}
            style={{
              width: natural.width * scale,
              height: natural.height * scale,
              left: -crop.x * scale,
              top: -crop.y * scale,
            }}
          />
          <span className="square-image-editor-frame" aria-hidden="true" />
        </div>
        {framing && (
          <p className="square-image-editor-status" role="status">
            Adjusting face position…
          </p>
        )}
        <label className="square-image-editor-zoom">
          Zoom
          <input
            aria-label="Zoom crop"
            type="range"
            min="1"
            max="3"
            step="0.01"
            disabled={!natural.width || saving}
            value={zoom}
            onChange={(event) => {
              edited.current = true;
              setCrop((current) =>
                zoomSquareCrop(current, natural.width, natural.height, Number(event.target.value)),
              );
            }}
          />
        </label>
        <label className="square-image-editor-zoom">
          Horizontal
          <input
            aria-label="Horizontal crop position"
            type="range"
            min="0"
            max="100"
            step="0.1"
            disabled={natural.width <= crop.side + 0.01 || saving}
            value={natural.width > crop.side ? (100 * crop.x) / (natural.width - crop.side) : 50}
            onChange={(event) => position("x", Number(event.target.value))}
          />
        </label>
        <label className="square-image-editor-zoom">
          Vertical
          <input
            aria-label="Vertical crop position"
            type="range"
            min="0"
            max="100"
            step="0.1"
            disabled={natural.height <= crop.side + 0.01 || saving}
            value={natural.height > crop.side ? (100 * crop.y) / (natural.height - crop.side) : 50}
            onChange={(event) => position("y", Number(event.target.value))}
          />
        </label>
        <button
          type="button"
          className="square-image-editor-reset"
          disabled={saving || framing || !natural.width}
          onClick={() => void autoFrame(true)}
        >
          {portrait ? "Auto-fit face" : "Reset crop"}
        </button>
        {error && (
          <p className="square-image-editor-error" role="alert">
            {error}
          </p>
        )}
        <footer>
          <button
            type="button"
            className="square-image-editor-cancel"
            disabled={saving}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="square-image-editor-save"
            disabled={!natural.width || saving || framing}
            onClick={() => void saveCrop()}
          >
            {saving ? "Saving…" : "Save crop"}
          </button>
        </footer>
      </section>
    </div>
  );
}
