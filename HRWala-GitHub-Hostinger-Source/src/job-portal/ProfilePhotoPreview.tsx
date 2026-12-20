import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./profile-photo-preview.css";

export default function ProfilePhotoPreview({
  src,
  name,
  className = "candidate-profile-photo",
}: {
  src: string;
  name: string;
  className?: string;
}) {
  const source = useRef<HTMLImageElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const enlarged = useRef<HTMLImageElement>(null);
  const [open, setOpen] = useState(false);
  const closing = useRef(false);
  const animation = useRef<Animation | null>(null);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function sourceTransform() {
    const from = source.current?.getBoundingClientRect();
    const to = enlarged.current?.getBoundingClientRect();
    if (!from || !to) return "none";
    return `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(${from.width / to.width}, ${from.height / to.height})`;
  }

  useEffect(() => {
    if (!open || !dialog.current || !enlarged.current) return;
    closing.current = false;
    dialog.current.showModal();
    animation.current = enlarged.current.animate(
      [
        { transform: sourceTransform(), borderRadius: "50%" },
        { transform: "none", borderRadius: "18px" },
      ],
      { duration: reduced() ? 0 : 300, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
    return () => {
      animation.current?.cancel();
    };
  }, [open]);

  async function close() {
    if (closing.current) return;
    closing.current = true;
    animation.current?.cancel();
    const image = enlarged.current;
    if (image) {
      animation.current = image.animate(
        [
          { transform: "none", borderRadius: "18px" },
          { transform: sourceTransform(), borderRadius: "50%" },
        ],
        { duration: reduced() ? 0 : 260, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" },
      );
      try {
        await animation.current.finished;
      } catch {
        /* Unmounted during navigation. */
      }
    }
    dialog.current?.close();
    setOpen(false);
    source.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <img
        ref={source}
        className={`${className} candidate-profile-photo-trigger`}
        src={src}
        alt={`${name} profile`}
        role="button"
        tabIndex={0}
        aria-label={`Enlarge ${name}'s profile photo`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      />
      {open &&
        createPortal(
          <dialog
            ref={dialog}
            className="profile-photo-preview"
            aria-label={`${name}'s profile photo`}
            onCancel={(event) => {
              event.preventDefault();
              event.stopPropagation();
              void close();
            }}
            onClick={(event) => {
              event.stopPropagation();
              if (event.target === event.currentTarget) void close();
            }}
            onKeyDown={(event) => event.stopPropagation()}
          >
            <img
              ref={enlarged}
              className="profile-photo-preview-image"
              src={src}
              alt={`${name} profile`}
            />
            <button
              type="button"
              className="profile-photo-preview-close"
              aria-label="Close photo"
              onClick={() => void close()}
              autoFocus
            >
              ×
            </button>
          </dialog>,
          document.body,
        )}
    </>
  );
}
