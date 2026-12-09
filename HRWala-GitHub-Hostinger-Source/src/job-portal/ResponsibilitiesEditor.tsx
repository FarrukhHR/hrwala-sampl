import { useCallback, useEffect, useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import "./responsibilities-editor.css";

const MAX_CHARS = 2000;
const ALLOWED_FONT_SIZES = new Set(["12px", "14px", "16px", "18px"]);
const FONT_SIZE_OPTIONS = [
  { value: "12px", label: "12 px (Small)" },
  { value: "14px", label: "14 px (Normal)" },
  { value: "16px", label: "16 px (Medium)" },
  { value: "18px", label: "18 px (Large)" },
] as const;

type ListKind = "none" | "bullet" | "decimal" | "alpha";

const HTML_TAG_RE = /<\/?(?:ul|ol|li|p|div|br|strong|b|span)\b/i;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function richTextToPlainText(raw: string): string {
  if (!raw) return "";
  const cleaned = raw.replace(/\u200B/g, "");
  if (!HTML_TAG_RE.test(cleaned)) {
    return cleaned;
  }
  if (typeof DOMParser === "undefined") {
    return cleaned
      .replace(/<\/?(?:li|p|div|br|ul|ol)[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
  const doc = new DOMParser().parseFromString(`<div>${cleaned}</div>`, "text/html");
  const lines: string[] = [];
  let currentLine = "";

  const flushLine = () => {
    lines.push(currentLine);
    currentLine = "";
  };

  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      currentLine += node.textContent || "";
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    if (tag === "br") {
      flushLine();
      return;
    }
    const isBlock = tag === "div" || tag === "p" || tag === "li" || tag === "ul" || tag === "ol";
    if (isBlock && currentLine) {
      flushLine();
    }
    Array.from(el.childNodes).forEach(walk);
    if ((tag === "div" || tag === "p" || tag === "li") && (currentLine || lines.length > 0)) {
      flushLine();
    }
  };

  const root = doc.body.firstElementChild || doc.body;
  Array.from(root.childNodes).forEach(walk);
  if (currentLine) lines.push(currentLine);

  return lines.join("\n").replace(/\n+$/g, "");
}

export function sanitizeResponsibilitiesHtml(raw: string): string {
  if (!raw) return "";
  const withoutZwsp = raw.replace(/\u200B/g, "");
  if (typeof DOMParser === "undefined") return withoutZwsp;

  const doc = new DOMParser().parseFromString(`<div>${withoutZwsp}</div>`, "text/html");
  const outDoc = document.implementation.createHTMLDocument("");

  const sanitizeNode = (node: Node): Node[] => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = (node.textContent || "").replace(/\u200B/g, "");
      return txt ? [outDoc.createTextNode(txt)] : [];
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return [];
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === "script" || tag === "style") return [];
    if (tag === "br") return [outDoc.createElement("br")];

    const children = Array.from(el.childNodes).flatMap(sanitizeNode);

    if (tag === "b" || tag === "strong") {
      const strong = outDoc.createElement("strong");
      children.forEach((child) => strong.appendChild(child));
      return children.length ? [strong] : [];
    }

    if (tag === "font") {
      const sizeAttr = el.getAttribute("data-fs") || el.style.fontSize;
      if (sizeAttr && ALLOWED_FONT_SIZES.has(sizeAttr)) {
        const span = outDoc.createElement("span");
        span.style.fontSize = sizeAttr;
        span.setAttribute("data-fs", sizeAttr);
        children.forEach((child) => span.appendChild(child));
        return children.length ? [span] : [];
      }
      return children;
    }

    if (tag === "span") {
      const rawFs = (el.getAttribute("data-fs") || el.style.fontSize || "").trim();
      const fw = (el.style.fontWeight || "").trim();
      let wrapped: Node[] = children;
      if (fw === "bold" || Number(fw) >= 700) {
        const strong = outDoc.createElement("strong");
        wrapped.forEach((child) => strong.appendChild(child));
        wrapped = wrapped.length ? [strong] : [];
      }
      if (ALLOWED_FONT_SIZES.has(rawFs)) {
        const span = outDoc.createElement("span");
        span.style.fontSize = rawFs;
        span.setAttribute("data-fs", rawFs);
        wrapped.forEach((child) => span.appendChild(child));
        return wrapped.length ? [span] : [];
      }
      return wrapped;
    }

    if (tag === "ul") {
      const ul = outDoc.createElement("ul");
      children.forEach((child) => {
        if (child.nodeName.toLowerCase() === "li") {
          ul.appendChild(child);
        } else if ((child.textContent || "").trim()) {
          const li = outDoc.createElement("li");
          li.appendChild(child);
          ul.appendChild(li);
        }
      });
      return ul.childNodes.length ? [ul] : [];
    }

    if (tag === "ol") {
      const ol = outDoc.createElement("ol");
      const isAlpha =
        el.getAttribute("type") === "a" ||
        el.getAttribute("data-list") === "alpha" ||
        el.style.listStyleType === "lower-alpha";
      ol.setAttribute("type", isAlpha ? "a" : "1");
      ol.setAttribute("data-list", isAlpha ? "alpha" : "decimal");
      children.forEach((child) => {
        if (child.nodeName.toLowerCase() === "li") {
          ol.appendChild(child);
        } else if ((child.textContent || "").trim()) {
          const li = outDoc.createElement("li");
          li.appendChild(child);
          ol.appendChild(li);
        }
      });
      return ol.childNodes.length ? [ol] : [];
    }

    if (tag === "li") {
      const li = outDoc.createElement("li");
      children.forEach((child) => li.appendChild(child));
      return [li];
    }

    if (tag === "div" || tag === "p") {
      const div = outDoc.createElement("div");
      if (children.length === 0) {
        div.appendChild(outDoc.createElement("br"));
      } else {
        children.forEach((child) => div.appendChild(child));
      }
      return [div];
    }

    return children;
  };

  const container = outDoc.createElement("div");
  const sourceRoot = doc.body.firstElementChild || doc.body;
  Array.from(sourceRoot.childNodes)
    .flatMap(sanitizeNode)
    .forEach((n) => container.appendChild(n));

  const html = container.innerHTML;
  if (!richTextToPlainText(html).trim()) return "";
  return html;
}

export function normalizeResponsibilitiesHtml(raw: string): string {
  if (!raw || !raw.trim()) return "";
  if (HTML_TAG_RE.test(raw)) {
    return sanitizeResponsibilitiesHtml(raw);
  }

  const lines = raw.split(/\r?\n/);
  const parts: string[] = [];
  let activeList: "bullet" | "decimal" | "alpha" | null = null;

  const closeList = () => {
    if (!activeList) return;
    parts.push(activeList === "bullet" ? "</ul>" : "</ol>");
    activeList = null;
  };

  for (const line of lines) {
    const trimmed = line.trim();
    const bulletMatch = /^(?:[\u2022\-*])\s*(.*)$/.exec(trimmed);
    const decimalMatch = /^\d+[.)]\s+(.*)$/.exec(trimmed);
    const alphaMatch = /^[a-z][.)]\s+(.*)$/i.exec(trimmed);

    if (bulletMatch) {
      if (activeList !== "bullet") {
        closeList();
        parts.push("<ul>");
        activeList = "bullet";
      }
      parts.push(`<li>${escapeHtml(bulletMatch[1])}</li>`);
    } else if (decimalMatch) {
      if (activeList !== "decimal") {
        closeList();
        parts.push('<ol type="1" data-list="decimal">');
        activeList = "decimal";
      }
      parts.push(`<li>${escapeHtml(decimalMatch[1])}</li>`);
    } else if (alphaMatch) {
      if (activeList !== "alpha") {
        closeList();
        parts.push('<ol type="a" data-list="alpha">');
        activeList = "alpha";
      }
      parts.push(`<li>${escapeHtml(alphaMatch[1])}</li>`);
    } else {
      closeList();
      parts.push(trimmed ? `<div>${escapeHtml(line)}</div>` : "<div><br></div>");
    }
  }

  closeList();
  return sanitizeResponsibilitiesHtml(parts.join(""));
}

export function RichResponsibilities({ html, fallback = "Not provided" }: { html?: string; fallback?: string }) {
  const normalized = normalizeResponsibilitiesHtml(html || "");
  if (!normalized) return <span>{fallback}</span>;
  return <div className="resp-rich-content" dangerouslySetInnerHTML={{ __html: normalized }} />;
}

function closestInside<K extends keyof HTMLElementTagNameMap>(
  node: Node | null,
  tagName: K,
  boundary: HTMLElement,
): HTMLElementTagNameMap[K] | null {
  let curr: Node | null = node;
  const target = tagName.toUpperCase();
  while (curr && curr !== boundary) {
    if (curr.nodeType === Node.ELEMENT_NODE && (curr as HTMLElement).tagName === target) {
      return curr as HTMLElementTagNameMap[K];
    }
    curr = curr.parentNode;
  }
  return null;
}

function closestListInside(node: Node | null, boundary: HTMLElement): HTMLUListElement | HTMLOListElement | null {
  let curr: Node | null = node;
  while (curr && curr !== boundary) {
    if (curr.nodeType === Node.ELEMENT_NODE) {
      const tag = (curr as HTMLElement).tagName;
      if (tag === "UL" || tag === "OL") return curr as HTMLUListElement | HTMLOListElement;
    }
    curr = curr.parentNode;
  }
  return null;
}

function placeCaretAtEnd(node: Node) {
  const sel = window.getSelection();
  if (!sel) return;
  const range = document.createRange();
  if (node.nodeType === Node.TEXT_NODE) {
    const len = (node.nodeValue || "").length;
    range.setStart(node, len);
    range.collapse(true);
  } else {
    range.selectNodeContents(node);
    range.collapse(false);
  }
  sel.removeAllRanges();
  sel.addRange(range);
}

function clampDomToMaxCharsKeepCaret(root: HTMLElement, maxChars: number) {
  let remaining = maxChars;
  let lastKeptNode: Node = root;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const toRemove: Node[] = [];
  let current = walker.nextNode();
  while (current) {
    const raw = (current.nodeValue || "").replace(/\u200B/g, "");
    if (remaining <= 0) {
      toRemove.push(current);
    } else if (raw.length > remaining) {
      current.nodeValue = raw.slice(0, remaining);
      lastKeptNode = current;
      remaining = 0;
    } else {
      remaining -= raw.length;
      lastKeptNode = current;
    }
    current = walker.nextNode();
  }
  toRemove.forEach((n) => n.parentNode?.removeChild(n));
  placeCaretAtEnd(lastKeptNode);
}

function placeCaretAtStart(el: HTMLElement) {
  const sel = window.getSelection();
  if (!sel) return;
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

export default function ResponsibilitiesEditor({
  value,
  onChange,
  name,
  readOnly = false,
}: {
  value: string;
  onChange: (value: string) => void;
  name: string;
  readOnly?: boolean;
}) {
  const labelId = useId();
  const editorRef = useRef<HTMLDivElement>(null);
  const lastEmittedRef = useRef<string | null>(null);
  const savedRangeRef = useRef<Range | null>(null);

  const [isBold, setIsBold] = useState(false);
  const [fontSize, setFontSize] = useState<string>("14px");
  const [listKind, setListKind] = useState<ListKind>("none");

  const plainText = richTextToPlainText(value);
  const charCount = Math.min(plainText.length, MAX_CHARS);
  const isEmpty = plainText.trim().length === 0;
  const isGreenComplete = charCount >= MAX_CHARS;

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (lastEmittedRef.current === value) return;
    if (document.activeElement === el && value !== "") {
      lastEmittedRef.current = value;
      return;
    }
    const normalized = normalizeResponsibilitiesHtml(value);
    if (el.innerHTML !== normalized) {
      el.innerHTML = normalized;
    }
    lastEmittedRef.current = value;
  }, [value]);

  const inspectSelection = useCallback(() => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (!el.contains(range.commonAncestorContainer)) return;

    savedRangeRef.current = range.cloneRange();

    try {
      setIsBold(document.queryCommandState("bold"));
    } catch {
      setIsBold(false);
    }

    const listEl = closestListInside(range.startContainer, el);
    if (!listEl) {
      setListKind("none");
    } else if (listEl.tagName === "UL") {
      setListKind("bullet");
    } else {
      const isAlpha =
        listEl.getAttribute("type") === "a" ||
        listEl.getAttribute("data-list") === "alpha" ||
        listEl.style.listStyleType === "lower-alpha";
      setListKind(isAlpha ? "alpha" : "decimal");
    }

    let curr: Node | null = range.startContainer;
    let detectedSize = "14px";
    while (curr && curr !== el) {
      if (curr.nodeType === Node.ELEMENT_NODE) {
        const fs = ((curr as HTMLElement).getAttribute("data-fs") || (curr as HTMLElement).style.fontSize || "").trim();
        if (ALLOWED_FONT_SIZES.has(fs)) {
          detectedSize = fs;
          break;
        }
      }
      curr = curr.parentNode;
    }
    setFontSize(detectedSize);
  }, []);

  useEffect(() => {
    const handler = () => inspectSelection();
    document.addEventListener("selectionchange", handler);
    return () => document.removeEventListener("selectionchange", handler);
  }, [inspectSelection]);

  const emitChange = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const sanitized = sanitizeResponsibilitiesHtml(el.innerHTML);
    lastEmittedRef.current = sanitized;
    onChange(sanitized);
    inspectSelection();
  }, [onChange, inspectSelection]);

  const restoreSelection = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const sel = window.getSelection();
    const hadLiveSelectionInEditor =
      Boolean(sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer));
    const liveClone = hadLiveSelectionInEditor && sel ? sel.getRangeAt(0).cloneRange() : null;
    el.focus();
    if (!sel) return;
    if (liveClone && el.contains(liveClone.commonAncestorContainer)) {
      sel.removeAllRanges();
      sel.addRange(liveClone);
      return;
    }
    if (savedRangeRef.current && el.contains(savedRangeRef.current.commonAncestorContainer)) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
      return;
    }
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
  }, []);

  const toggleBold = () => {
    if (readOnly) return;
    restoreSelection();
    document.execCommand("bold", false);
    emitChange();
  };

  const applyFontSize = (nextSize: string) => {
    if (readOnly || !ALLOWED_FONT_SIZES.has(nextSize)) return;
    const el = editorRef.current;
    if (!el) return;
    restoreSelection();
    setFontSize(nextSize);

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);

    if (!range.collapsed) {
      document.execCommand("fontSize", false, "7");
      const fonts = Array.from(el.querySelectorAll("font[size='7']"));
      fonts.forEach((fontEl) => {
        const span = document.createElement("span");
        span.style.fontSize = nextSize;
        span.setAttribute("data-fs", nextSize);
        Array.from(fontEl.querySelectorAll<HTMLElement>("span[data-fs]")).forEach((inner) => {
          inner.style.fontSize = "";
          inner.removeAttribute("data-fs");
        });
        while (fontEl.firstChild) span.appendChild(fontEl.firstChild);
        fontEl.replaceWith(span);
      });
      emitChange();
    } else {
      const span = document.createElement("span");
      span.style.fontSize = nextSize;
      span.setAttribute("data-fs", nextSize);
      const zwsp = document.createTextNode("\u200B");
      span.appendChild(zwsp);
      range.insertNode(span);
      const caret = document.createRange();
      caret.setStart(zwsp, 1);
      caret.collapse(true);
      sel.removeAllRanges();
      sel.addRange(caret);
      savedRangeRef.current = caret.cloneRange();
    }
  };

  const toggleList = (targetKind: Exclude<ListKind, "none">) => {
    if (readOnly) return;
    const el = editorRef.current;
    if (!el) return;
    restoreSelection();

    const sel = window.getSelection();
    const activeNode = sel && sel.rangeCount > 0 ? sel.getRangeAt(0).startContainer : null;
    const existingList = closestListInside(activeNode, el);

    const configureOl = (ol: HTMLOListElement, kind: "decimal" | "alpha") => {
      ol.setAttribute("type", kind === "alpha" ? "a" : "1");
      ol.setAttribute("data-list", kind);
      ol.style.listStyleType = kind === "alpha" ? "lower-alpha" : "decimal";
    };

    const convertListTag = (fromList: HTMLUListElement | HTMLOListElement, toTag: "ul" | "ol") => {
      const replacement = document.createElement(toTag);
      while (fromList.firstChild) {
        replacement.appendChild(fromList.firstChild);
      }
      fromList.replaceWith(replacement);
      const firstLi = replacement.querySelector("li");
      if (firstLi) {
        const r = document.createRange();
        r.selectNodeContents(firstLi);
        r.collapse(false);
        sel?.removeAllRanges();
        sel?.addRange(r);
      }
      return replacement;
    };

    if (targetKind === "bullet") {
      if (existingList?.tagName === "UL") {
        document.execCommand("insertUnorderedList", false);
      } else if (existingList?.tagName === "OL") {
        convertListTag(existingList, "ul");
      } else {
        document.execCommand("insertUnorderedList", false);
      }
    } else {
      if (existingList?.tagName === "OL") {
        const currentIsAlpha =
          existingList.getAttribute("type") === "a" ||
          existingList.getAttribute("data-list") === "alpha";
        const currentKind: "decimal" | "alpha" = currentIsAlpha ? "alpha" : "decimal";
        if (currentKind === targetKind) {
          document.execCommand("insertOrderedList", false);
        } else {
          configureOl(existingList as HTMLOListElement, targetKind);
        }
      } else if (existingList?.tagName === "UL") {
        const ol = convertListTag(existingList, "ol") as HTMLOListElement;
        configureOl(ol, targetKind);
      } else {
        document.execCommand("insertOrderedList", false);
        const nextSel = window.getSelection();
        const createdOl =
          (nextSel && nextSel.rangeCount > 0
            ? (closestListInside(nextSel.getRangeAt(0).startContainer, el) as HTMLOListElement | null)
            : null) || el.querySelector("ol:not([data-list])");
        if (createdOl && createdOl.tagName === "OL") {
          configureOl(createdOl as HTMLOListElement, targetKind);
        }
      }
    }

    emitChange();
  };

  const unwrapListItemToLine = (li: HTMLLIElement, list: HTMLUListElement | HTMLOListElement) => {
    const div = document.createElement("div");
    while (li.firstChild) {
      div.appendChild(li.firstChild);
    }
    if (!div.innerHTML.replace(/\u200B/g, "").trim()) {
      div.innerHTML = "<br>";
    }

    const items = Array.from(list.children).filter((c): c is HTMLLIElement => c.tagName === "LI");
    const idx = items.indexOf(li);

    if (items.length <= 1) {
      list.replaceWith(div);
    } else if (idx === 0) {
      list.parentNode?.insertBefore(div, list);
      li.remove();
    } else if (idx === items.length - 1) {
      list.parentNode?.insertBefore(div, list.nextSibling);
      li.remove();
    } else {
      const afterList = list.cloneNode(false) as HTMLUListElement | HTMLOListElement;
      for (let i = idx + 1; i < items.length; i++) {
        afterList.appendChild(items[i]);
      }
      li.remove();
      list.parentNode?.insertBefore(div, list.nextSibling);
      div.parentNode?.insertBefore(afterList, div.nextSibling);
    }

    placeCaretAtStart(div);
    emitChange();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (readOnly) return;
    const el = editorRef.current;
    if (!el) return;

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "b") {
      event.preventDefault();
      toggleBold();
      return;
    }

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);

    if (event.key === "Backspace" && range.collapsed) {
      const li = closestInside(range.startContainer, "li", el);
      const list = li ? closestListInside(li, el) : null;
      if (li && list) {
        const preRange = document.createRange();
        preRange.selectNodeContents(li);
        preRange.setEnd(range.startContainer, range.startOffset);
        const textBeforeCaret = preRange.toString().replace(/\u200B/g, "");
        if (textBeforeCaret.length === 0) {
          event.preventDefault();
          unwrapListItemToLine(li, list);
          return;
        }
      }
    }

    if (event.key === "Enter" && !event.shiftKey && range.collapsed) {
      const li = closestInside(range.startContainer, "li", el);
      const list = li ? closestListInside(li, el) : null;
      if (li && list && (li.textContent || "").replace(/\u200B/g, "").trim() === "") {
        event.preventDefault();
        unwrapListItemToLine(li, list);
        return;
      }
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    if (readOnly) return;
    event.preventDefault();
    const el = editorRef.current;
    if (!el) return;
    const pasted = event.clipboardData.getData("text/plain");
    if (!pasted) return;

    const sel = window.getSelection();
    const selectedLen =
      sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer)
        ? sel.toString().replace(/\u200B/g, "").length
        : 0;
    const currentLen = richTextToPlainText(el.innerHTML).length;
    const remaining = Math.max(0, MAX_CHARS - (currentLen - selectedLen));
    if (remaining <= 0) return;

    const clipped = pasted.slice(0, remaining);
    document.execCommand("insertText", false, clipped);
    emitChange();
  };

  return (
    <div className="dashboard-field dashboard-responsibilities resp-editor-field">
      <span id={labelId} className="resp-editor-label">
        Responsibilities{" "}
        <span className="dashboard-responsibilities-guidance">
          (Add Responsibilities to help companies find you)
        </span>
      </span>

      <div className={`resp-editor-shell${!readOnly && isGreenComplete ? " is-limit-ok" : ""}`}>
        {!readOnly && (
          <div className="resp-editor-toolbar" role="toolbar" aria-label="Responsibilities formatting">
            <div className="resp-toolbar-group">
              <button
                type="button"
                className={`resp-toolbar-btn is-bold-btn${isBold ? " is-active" : ""}`}
                aria-pressed={isBold}
                title="Bold (Ctrl+B)"
                onMouseDown={(e) => e.preventDefault()}
                onClick={toggleBold}
              >
                B
              </button>

              <span className="resp-toolbar-size-wrap">
                <select
                  className="resp-toolbar-size"
                  aria-label="Font size"
                  value={fontSize}
                  onChange={(e) => applyFontSize(e.target.value)}
                >
                  {FONT_SIZE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </span>
            </div>

            <span className="resp-toolbar-divider" aria-hidden="true" />

            <div className="resp-toolbar-group" role="group" aria-label="List style">
              <button
                type="button"
                className={`resp-toolbar-btn${listKind === "bullet" ? " is-active" : ""}`}
                aria-pressed={listKind === "bullet"}
                title="Bullet list (•)"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => toggleList("bullet")}
              >
                <span aria-hidden="true">&bull;</span> Bullets
              </button>

              <button
                type="button"
                className={`resp-toolbar-btn${listKind === "decimal" ? " is-active" : ""}`}
                aria-pressed={listKind === "decimal"}
                title="Numbered list (1, 2, 3)"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => toggleList("decimal")}
              >
                <span aria-hidden="true">1.</span> Number
              </button>

              <button
                type="button"
                className={`resp-toolbar-btn${listKind === "alpha" ? " is-active" : ""}`}
                aria-pressed={listKind === "alpha"}
                title="Alphabet list (a, b, c)"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => toggleList("alpha")}
              >
                <span aria-hidden="true">a.</span> ABC
              </button>
            </div>
          </div>
        )}

        <div className="resp-editor-body-wrap">
          <div
            ref={editorRef}
            role="textbox"
            aria-multiline="true"
            aria-labelledby={labelId}
            contentEditable={!readOnly}
            suppressContentEditableWarning
            tabIndex={readOnly ? -1 : 0}
            className={`resp-editor-surface${isEmpty ? " is-empty" : ""}`}
            data-placeholder="Describe your responsibilities (use toolbar for bullets, 1.2.3, a.b.c, bold, or font size)..."
            onKeyDown={handleKeyDown}
            onKeyUp={inspectSelection}
            onMouseUp={inspectSelection}
            onPaste={handlePaste}
            onBeforeInput={(event) => {
              if (readOnly) {
                event.preventDefault();
                return;
              }
              const native = event.nativeEvent as InputEvent;
              if (native.isComposing) return;
              const inputType = native.inputType || "";
              if (
                inputType.startsWith("insert") &&
                inputType !== "insertOrderedList" &&
                inputType !== "insertUnorderedList"
              ) {
                const el = editorRef.current;
                if (!el) return;
                const sel = window.getSelection();
                const selectedLen =
                  sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer)
                    ? sel.toString().replace(/\u200B/g, "").length
                    : 0;
                const currLen = richTextToPlainText(el.innerHTML).length;
                const remaining = MAX_CHARS - (currLen - selectedLen);
                if (remaining <= 0) {
                  event.preventDefault();
                  return;
                }
                const insertedText =
                  native.data ??
                  (inputType === "insertParagraph" || inputType === "insertLineBreak" ? "\n" : "");
                if (insertedText.length > remaining) {
                  event.preventDefault();
                  document.execCommand("insertText", false, insertedText.slice(0, remaining));
                  emitChange();
                }
              }
            }}
            onCompositionEnd={() => {
              const el = editorRef.current;
              if (!el) return;
              if (richTextToPlainText(el.innerHTML).length > MAX_CHARS) {
                clampDomToMaxCharsKeepCaret(el, MAX_CHARS);
              }
              emitChange();
            }}
            onInput={(event) => {
              const native = event.nativeEvent as InputEvent;
              if (native.isComposing) return;
              const el = editorRef.current;
              if (el && richTextToPlainText(el.innerHTML).length > MAX_CHARS) {
                clampDomToMaxCharsKeepCaret(el, MAX_CHARS);
              }
              emitChange();
            }}
          />
          {!readOnly && (
            <small className={`resp-editor-count${isGreenComplete ? " is-complete" : ""}`}>
              {charCount}/{MAX_CHARS}
            </small>
          )}
        </div>
      </div>

      <input type="hidden" name={name} value={value} />
    </div>
  );
}
