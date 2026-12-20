import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import "./employer-banner-modal.css";

type Props = {
  open: boolean;
  initialStep?: "prompt" | "crop";
  existingBannerUrl?: string;
  companyName?: string;
  sector?: string;
  busy?: boolean;
  onClose: () => void;
  onSaveBanner: (file: File) => Promise<void>;
};

const OUTPUT_WIDTH = 2034;
const OUTPUT_HEIGHT = 254;
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function EmployerBannerModal({
  open,
  initialStep = "prompt",
  existingBannerUrl = "",
  companyName = "",
  sector = "",
  busy = false,
  onClose,
  onSaveBanner,
}: Props) {
  const [step, setStep] = useState<"prompt" | "crop">(initialStep);
  const [imageSrc, setImageSrc] = useState("");
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [normX, setNormX] = useState(0);
  const [normY, setNormY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startOffsetX: number;
    startOffsetY: number;
  } | null>(null);

  const aiPrompt = useMemo(() => {
    const cleanName = companyName.trim() || "our company";
    const cleanSector = sector.trim() || "our industry";
    return `Create a sleek, ultra-wide corporate company profile banner in exact 1017 x 127 px (8:1 aspect ratio) dimensions for ${cleanName} (${cleanSector}). Seamlessly integrate the attached company logo with balanced negative space, keeping the bottom-left corner (180 x 60 px) clean for the circular profile logo overlap. Style: modern executive corporate branding, refined color gradient and subtle geometric accents harmonized with the logo palette, crisp professional typography with a short brand tagline, high resolution, edge-to-edge full-bleed background with no white borders or margins.`;
  }, [companyName, sector]);

  function revokeObjectUrl() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }

  useEffect(() => {
    if (!open) {
      revokeObjectUrl();
      setImageSrc("");
      setDragging(false);
      dragStateRef.current = null;
      return;
    }
    setError("");
    setCopied(false);
    setZoom(1);
    setNormX(0);
    setNormY(0);
    setNaturalSize({ w: 0, h: 0 });
    if (initialStep === "crop" && existingBannerUrl) {
      setStep("crop");
      setImageSrc(existingBannerUrl);
    } else {
      setStep("prompt");
      setImageSrc("");
    }
  }, [open, initialStep, existingBannerUrl]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving && !busy) {
        onClose();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, saving, busy, onClose]);

  useEffect(() => {
    return () => {
      revokeObjectUrl();
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!open || step !== "crop" || !stage) return;
    const measure = () => {
      setStageSize({ w: stage.clientWidth, h: stage.clientHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [open, step, imageSrc]);

  if (!open) return null;

  const baseScale =
    stageSize.w > 0 && stageSize.h > 0 && naturalSize.w > 0 && naturalSize.h > 0
      ? Math.max(stageSize.w / naturalSize.w, stageSize.h / naturalSize.h)
      : 1;
  const scale = baseScale * zoom;
  const drawW = naturalSize.w * scale;
  const drawH = naturalSize.h * scale;
  const maxOffsetX = Math.max(0, (drawW - stageSize.w) / 2);
  const maxOffsetY = Math.max(0, (drawH - stageSize.h) / 2);
  const offsetX = normX * maxOffsetX;
  const offsetY = normY * maxOffsetY;

  function loadSelectedFile(file?: File) {
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, WebP).");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError("Image must be 4 MB or smaller.");
      return;
    }
    revokeObjectUrl();
    const nextUrl = URL.createObjectURL(file);
    objectUrlRef.current = nextUrl;
    setZoom(1);
    setNormX(0);
    setNormY(0);
    setNaturalSize({ w: 0, h: 0 });
    setImageSrc(nextUrl);
    setStep("crop");
  }

  function handleFileInput(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    loadSelectedFile(file);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragOver(false);
    const file = event.dataTransfer.files?.[0];
    loadSelectedFile(file);
  }

  async function handleCopyPrompt() {
    setError("");
    let ok = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(aiPrompt);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const helper = document.createElement("textarea");
        helper.value = aiPrompt;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        ok = document.execCommand("copy");
        document.body.removeChild(helper);
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      setError("Could not copy automatically. Please select and copy the prompt text.");
      return;
    }
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    dragStateRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startOffsetX: offsetX,
      startOffsetY: offsetY,
    };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startClientX;
    const dy = event.clientY - drag.startClientY;
    const nextX = clamp(drag.startOffsetX + dx, -maxOffsetX, maxOffsetX);
    const nextY = clamp(drag.startOffsetY + dy, -maxOffsetY, maxOffsetY);
    setNormX(maxOffsetX > 0 ? nextX / maxOffsetX : 0);
    setNormY(maxOffsetY > 0 ? nextY / maxOffsetY : 0);
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragStateRef.current?.pointerId === event.pointerId) {
      dragStateRef.current = null;
      setDragging(false);
    }
  }

  async function handleSave() {
    const imgEl = imgRef.current;
    if (!imgEl || !naturalSize.w || !naturalSize.h) {
      setError("Banner image is still loading. Please try again.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_WIDTH;
      canvas.height = OUTPUT_HEIGHT;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);

      const exportBaseScale = Math.max(OUTPUT_WIDTH / naturalSize.w, OUTPUT_HEIGHT / naturalSize.h);
      const exportScale = exportBaseScale * zoom;
      const exportDrawW = naturalSize.w * exportScale;
      const exportDrawH = naturalSize.h * exportScale;
      const exportMaxX = Math.max(0, (exportDrawW - OUTPUT_WIDTH) / 2);
      const exportMaxY = Math.max(0, (exportDrawH - OUTPUT_HEIGHT) / 2);
      const destX = (OUTPUT_WIDTH - exportDrawW) / 2 + normX * exportMaxX;
      const destY = (OUTPUT_HEIGHT - exportDrawH) / 2 + normY * exportMaxY;

      ctx.drawImage(imgEl, destX, destY, exportDrawW, exportDrawH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((result) => resolve(result), "image/jpeg", 0.92),
      );
      if (!blob) throw new Error("Export failed");
      const file = new File([blob], "company-banner.jpg", { type: "image/jpeg" });
      await onSaveBanner(file);
      onClose();
    } catch {
      setError("Could not process this banner image. Please try another file.");
    } finally {
      setSaving(false);
    }
  }

  const isWorking = saving || busy;

  return createPortal(
    <div
      className="ebm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ebm-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isWorking) onClose();
      }}
    >
      <div className="ebm-dialog">
        <header className="ebm-header">
          <div className="ebm-header-title">
            <h2 id="ebm-modal-title">
              {step === "prompt" ? "Upload Company Banner" : "Crop & Adjust Banner"}
            </h2>
            <span className="ebm-size-badge">1017 × 127 px</span>
          </div>
          <button
            type="button"
            className="ebm-close-btn"
            aria-label="Close banner modal"
            disabled={isWorking}
            onClick={onClose}
          >
            &times;
          </button>
        </header>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="ebm-hidden-input"
          onChange={handleFileInput}
        />

        {step === "prompt" ? (
          <div className="ebm-body">
            <div className="ebm-prompt-card">
              <div className="ebm-prompt-head">
                <span>AI Banner Generator Prompt (1017 × 127)</span>
                <button
                  type="button"
                  className={`ebm-copy-btn${copied ? " is-copied" : ""}`}
                  onClick={() => void handleCopyPrompt()}
                >
                  {copied ? (
                    <>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <p className="ebm-prompt-text">{aiPrompt}</p>
            </div>

            <p className="ebm-instruction">
              Copy this prompt and paste it with your logo to your AI Agent
            </p>

            <div
              className={`ebm-dropzone${dragOver ? " is-drag-over" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0144ab"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <strong>Drop your banner image here, or browse</strong>
              <span>Recommended 1017 × 127 px or wider · Max 4 MB (PNG, JPG, WebP)</span>
            </div>

            {error ? (
              <p className="ebm-error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="ebm-footer">
              {existingBannerUrl ? (
                <button
                  type="button"
                  className="ebm-outline-btn"
                  onClick={() => {
                    setError("");
                    setZoom(1);
                    setNormX(0);
                    setNormY(0);
                    setNaturalSize({ w: 0, h: 0 });
                    setImageSrc(existingBannerUrl);
                    setStep("crop");
                  }}
                >
                  Adjust Current Banner
                </button>
              ) : (
                <span />
              )}
              <div className="ebm-footer-right">
                <button type="button" className="ebm-cancel-btn" onClick={onClose}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="ebm-primary-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Upload Banner Image
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="ebm-body">
            <div
              ref={stageRef}
              className={`ebm-crop-stage${dragging ? " is-dragging" : ""}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
            >
              {imageSrc ? (
                <img
                  ref={imgRef}
                  src={imageSrc}
                  alt="Banner crop preview"
                  draggable={false}
                  style={
                    naturalSize.w > 0
                      ? {
                          width: `${drawW}px`,
                          height: `${drawH}px`,
                          left: "50%",
                          top: "50%",
                          transform: `translate3d(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px), 0)`,
                        }
                      : undefined
                  }
                  onLoad={(event) => {
                    const img = event.currentTarget;
                    setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
                  }}
                />
              ) : null}

              <div className="ebm-crop-grid" aria-hidden="true" />
              <div className="ebm-logo-safe-zone" aria-hidden="true">
                <span>Logo overlap</span>
              </div>
            </div>

            <div className="ebm-crop-controls">
              <p className="ebm-crop-hint">Drag image to reposition · Use zoom to crop edges</p>
              <div className="ebm-zoom-row">
                <button
                  type="button"
                  className="ebm-zoom-step"
                  aria-label="Zoom out"
                  disabled={zoom <= 1 || isWorking}
                  onClick={() => setZoom((z) => clamp(Number((z - 0.1).toFixed(2)), 1, 4))}
                >
                  &minus;
                </button>
                <input
                  type="range"
                  aria-label="Banner zoom"
                  min={1}
                  max={4}
                  step={0.05}
                  value={zoom}
                  disabled={isWorking}
                  onChange={(event) => setZoom(Number(event.target.value))}
                />
                <button
                  type="button"
                  className="ebm-zoom-step"
                  aria-label="Zoom in"
                  disabled={zoom >= 4 || isWorking}
                  onClick={() => setZoom((z) => clamp(Number((z + 0.1).toFixed(2)), 1, 4))}
                >
                  +
                </button>
                <span className="ebm-zoom-badge">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  className="ebm-reset-btn"
                  disabled={isWorking}
                  onClick={() => {
                    setZoom(1);
                    setNormX(0);
                    setNormY(0);
                  }}
                >
                  Reset
                </button>
              </div>
            </div>

            {error ? (
              <p className="ebm-error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="ebm-footer">
              <button
                type="button"
                className="ebm-outline-btn"
                disabled={isWorking}
                onClick={() => {
                  setError("");
                  setStep("prompt");
                }}
              >
                Choose Another
              </button>
              <div className="ebm-footer-right">
                <button
                  type="button"
                  className="ebm-cancel-btn"
                  disabled={isWorking}
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="ebm-primary-btn"
                  disabled={isWorking || naturalSize.w === 0}
                  onClick={() => void handleSave()}
                >
                  {isWorking ? "Saving..." : "Save Banner"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
