import { alignRichTextYearColumns } from "./rich-text-year-columns";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import "./responsibilities-editor.css";

export const RESPONSIBILITIES_MAX_CHARS = 3000;
const MAX_CHARS = RESPONSIBILITIES_MAX_CHARS;
const ALLOWED_FONT_SIZES = new Set(["12px", "14px", "16px", "18px"]);
const FONT_SIZE_OPTIONS = [
  { value: "12px", label: "12 px (Small)" },
  { value: "14px", label: "14 px (Normal)" },
  { value: "16px", label: "16 px (Medium)" },
  { value: "18px", label: "18 px (Large)" },
] as const;

type ListKind = "none" | "bullet" | "decimal" | "alpha";

const HTML_TAG_RE = /<\/?(?:ul|ol|li|p|div|br|strong|b|span|em|i|u|s|blockquote|font|h[1-6])\b/i;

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
  if (typeof DOMParser === "undefined") return escapeHtml(withoutZwsp);
  const doc = new DOMParser().parseFromString(withoutZwsp, "text/html");
  const outDoc = document.implementation.createHTMLDocument("");
  const blocked = new Set([
    "script",
    "style",
    "iframe",
    "object",
    "embed",
    "svg",
    "math",
    "input",
    "button",
    "form",
    "link",
    "meta",
    "img",
  ]);
  const allowed = new Set([
    "p",
    "div",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "strike",
    "span",
    "ul",
    "ol",
    "li",
    "blockquote",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
  ]);
  function sanitize(node: Node): Node[] {
    if (node.nodeType === Node.TEXT_NODE)
      return [outDoc.createTextNode((node.textContent || "").replace(/\u200B/g, ""))];
    if (node.nodeType !== Node.ELEMENT_NODE) return [];
    const original = node as HTMLElement;
    const tag = original.tagName.toLowerCase();
    if (blocked.has(tag)) return [];
    const children = Array.from(original.childNodes).flatMap(sanitize);
    const clean = outDoc.createElement(
      allowed.has(tag) ? tag : ["font", "a"].includes(tag) ? "span" : "div",
    );
    children.forEach((child) => clean.appendChild(child));
    if (/^h[1-6]$/.test(tag)) {
      clean.style.fontSize = `${[24, 20, 18, 16, 14, 13][Number(tag[1]) - 1]}px`;
      clean.style.fontWeight = "700";
    }
    const size = (original.getAttribute("data-fs") || original.style.fontSize || "").trim();
    if (/^(?:[89]|[1-3]\d|4[0-8])(?:\.\d+)?px$|^(?:[6-9]|[12]\d|3[0-6])(?:\.\d+)?pt$/.test(size)) {
      clean.style.fontSize = size;
      clean.setAttribute("data-fs", size);
    }
    if (original.style.fontWeight === "bold" || Number(original.style.fontWeight) >= 600)
      clean.style.fontWeight = original.style.fontWeight;
    if (original.style.fontStyle === "italic") clean.style.fontStyle = "italic";
    const decoration = original.style.textDecorationLine || original.style.textDecoration;
    if (/^(?:underline|line-through)(?: (?:underline|line-through))*$/.test(decoration))
      clean.style.textDecorationLine = decoration;
    if (/^(left|right|center|justify)$/.test(original.style.textAlign))
      clean.style.textAlign = original.style.textAlign;
    const tabIndent = original.getAttribute("data-tab-indent");
    if (
      /^(p|div|li|h[1-6])$/.test(tag) &&
      tabIndent &&
      /^\d{1,2}(?:\.\d{1,6})?$/.test(tabIndent) &&
      Number(tabIndent) <= 64
    ) {
      clean.setAttribute("data-tab-indent", tabIndent);
      clean.style.paddingLeft = `${tabIndent}em`;
      clean.style.textIndent = `-${tabIndent}em`;
    }
    if (/^[a-zA-Z0-9 ,"'-]+$/.test(original.style.fontFamily))
      clean.style.fontFamily = original.style.fontFamily;
    const color = original.style.color;
    if (/^(?:#[a-f0-9]{3,8}|[a-z]+|rgba?\([\d.,%\s]+\)|hsla?\([\d.,%\s]+\))$/i.test(color))
      clean.style.color = color;
    if (tag === "ol") {
      const type =
        original.getAttribute("type") ||
        (original.getAttribute("data-list") === "alpha" ? "a" : "1");
      if (/^[1aAiI]$/.test(type)) clean.setAttribute("type", type);
      clean.setAttribute("data-list", type === "a" ? "alpha" : "decimal");
      clean.style.listStyleType =
        (
          {
            "1": "decimal",
            a: "lower-alpha",
            A: "upper-alpha",
            i: "lower-roman",
            I: "upper-roman",
          } as Record<string, string>
        )[type] || "decimal";
      const start = original.getAttribute("start");
      if (start && /^\d{1,5}$/.test(start)) clean.setAttribute("start", start);
    }
    const listStyle = original.style.listStyleType;
    if (
      /^(disc|circle|square|decimal|lower-alpha|upper-alpha|lower-roman|upper-roman)$/.test(
        listStyle,
      )
    )
      clean.style.listStyleType = listStyle;
    return [clean];
  }
  const container = outDoc.createElement("div");
  Array.from(doc.body.childNodes)
    .flatMap(sanitize)
    .forEach((node) => container.appendChild(node));
  return richTextToPlainText(container.innerHTML).trim() ? container.innerHTML : "";
}

/** Give wrapped lines the same starting position as leading eight-space tabs. */
export function alignEditorTabParagraphs(editor: HTMLElement) {
  for (const block of Array.from(
    editor.querySelectorAll<HTMLElement>("p,div,li,h1,h2,h3,h4,h5,h6"),
  )) {
    if (Array.from(block.children).some((child) => /^(P|DIV|UL|OL|LI|H[1-6])$/.test(child.tagName)))
      continue;
    const count = /^[ \u00a0]+/.exec(block.textContent || "")?.[0].length || 0;
    if (count < 8) {
      if (block.hasAttribute("data-tab-indent")) {
        block.removeAttribute("data-tab-indent");
        block.style.removeProperty("padding-left");
        block.style.removeProperty("text-indent");
      }
      continue;
    }
    const probe = document.createElement("span");
    probe.textContent = "\u00a0".repeat(count);
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre;pointer-events:none";
    block.appendChild(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    const fontSize = parseFloat(window.getComputedStyle(block).fontSize) || 14;
    const indent = Math.min(64, width ? width / fontSize : count * 0.25)
      .toFixed(6)
      .replace(/\.?0+$/, "");
    block.setAttribute("data-tab-indent", indent);
    block.style.paddingLeft = `${indent}em`;
    block.style.textIndent = `-${indent}em`;
  }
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

export function RichResponsibilities({
  html,
  fallback = "Not provided",
  alignYearColumns = false,
}: {
  html?: string;
  fallback?: string;
  alignYearColumns?: boolean;
}) {
  const sanitized = normalizeResponsibilitiesHtml(html || "");
  const normalized = alignYearColumns ? alignRichTextYearColumns(sanitized) : sanitized;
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

function closestListInside(
  node: Node | null,
  boundary: HTMLElement,
): HTMLUListElement | HTMLOListElement | null {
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
  label = "Responsibilities",
  guidance = "Add Responsibilities to help companies find you",
  hideLabel = false,
  placeholder = "Describe your responsibilities (use toolbar for bullets, numbers, bold, or font size)...",
  maxChars = MAX_CHARS,
  required = false,
  fixedFontSize,
}: {
  value: string;
  onChange: (value: string) => void;
  name: string;
  readOnly?: boolean;
  label?: string;
  guidance?: string;
  hideLabel?: boolean;
  placeholder?: string;
  maxChars?: number | null;
  required?: boolean;
  fixedFontSize?: "12px";
}) {
  const labelId = useId();
  const editorRef = useRef<HTMLDivElement>(null);
  const validationRef = useRef<HTMLTextAreaElement>(null);
  const lastEmittedRef = useRef<string | null>(null);
  const savedRangeRef = useRef<Range | null>(null);

  const [isBold, setIsBold] = useState(false);
  const [fontSize, setFontSize] = useState<string>("14px");
  const [listKind, setListKind] = useState<ListKind>("none");
  const [showValidationError, setShowValidationError] = useState(false);

  const plainText = richTextToPlainText(value);
  const charCount = plainText.length;
  const isEmpty = plainText.trim().length === 0;
  const isOverLimit = maxChars !== null && charCount > maxChars;
  const isGreenComplete = charCount > 0 && !isOverLimit;
  useEffect(() => {
    validationRef.current?.setCustomValidity(
      isOverLimit ? `${label} must be ${maxChars} characters or fewer.` : "",
    );
  }, [isOverLimit, label, maxChars]);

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
        const fs = (
          (curr as HTMLElement).getAttribute("data-fs") ||
          (curr as HTMLElement).style.fontSize ||
          ""
        ).trim();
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
    alignEditorTabParagraphs(el);
    if (fixedFontSize) {
      el.querySelectorAll<HTMLElement>("[style], [data-fs], font").forEach((node) => {
        node.style.removeProperty("font-size");
        node.removeAttribute("data-fs");
        node.removeAttribute("size");
      });
    }
    const sanitized = sanitizeResponsibilitiesHtml(el.innerHTML);
    lastEmittedRef.current = sanitized;
    onChange(sanitized);
    inspectSelection();
  }, [onChange, inspectSelection, fixedFontSize]);

  const restoreSelection = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const sel = window.getSelection();
    const hadLiveSelectionInEditor = Boolean(
      sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer),
    );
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
            ? (closestListInside(
                nextSel.getRangeAt(0).startContainer,
                el,
              ) as HTMLOListElement | null)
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

    if (
      event.key === "Tab" &&
      !event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      el.contains(range.commonAncestorContainer)
    ) {
      event.preventDefault();
      // Non-breaking spaces preserve the eight-space indent after save/render.
      if (range.collapsed) {
        const node =
          range.startContainer.nodeType === Node.ELEMENT_NODE
            ? (range.startContainer as Element)
            : range.startContainer.parentElement;
        const block = node?.closest("p,div,li,h1,h2,h3,h4,h5,h6");
        if (!block || block === el) document.execCommand("formatBlock", false, "p");
      }
      if (!document.execCommand("insertHTML", false, "&nbsp;".repeat(8))) {
        range.deleteContents();
        const spaces = document.createTextNode("\u00a0".repeat(8));
        range.insertNode(spaces);
        range.setStartAfter(spaces);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
      }
      emitChange();
      return;
    }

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
      if (!li) {
        const node =
          range.startContainer.nodeType === Node.ELEMENT_NODE
            ? (range.startContainer as Element)
            : range.startContainer.parentElement;
        const block = node?.closest("p,div");
        const spaces =
          block && block !== el ? /^[ \u00a0]+/.exec(block.textContent || "")?.[0].length || 0 : 0;
        if (spaces >= 8 && document.execCommand("insertParagraph", false)) {
          event.preventDefault();
          document.execCommand("insertHTML", false, "&nbsp;".repeat(spaces));
          emitChange();
          return;
        }
      }
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    if (readOnly) return;
    event.preventDefault();
    const el = editorRef.current;
    if (!el) return;
    const html = event.clipboardData.getData("text/html");
    const plain = event.clipboardData.getData("text/plain");
    const safeHtml = html ? sanitizeResponsibilitiesHtml(html) : "";
    if (safeHtml) document.execCommand("insertHTML", false, safeHtml);
    else if (plain) document.execCommand("insertHTML", false, normalizeResponsibilitiesHtml(plain));
    emitChange();
  };

  return (
    <div
      className={`dashboard-field dashboard-responsibilities resp-editor-field${hideLabel ? " is-unlabelled" : ""}${fixedFontSize ? " resp-fixed-font" : ""}`}
    >
      <span id={labelId} className={hideLabel ? "resp-editor-hidden-label" : "resp-editor-label"}>
        {label}
        {required && (
          <span className="resp-required" aria-hidden="true">
            {" "}
            *
          </span>
        )}{" "}
        {guidance && <span className="dashboard-responsibilities-guidance">({guidance})</span>}
      </span>

      <div className={`resp-editor-shell${!readOnly && isGreenComplete ? " is-limit-ok" : ""}`}>
        {!readOnly && (
          <div className="resp-editor-toolbar" role="toolbar" aria-label={`${label} formatting`}>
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

              {!fixedFontSize && (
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
              )}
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
            aria-required={required || undefined}
            aria-labelledby={labelId}
            contentEditable={!readOnly}
            suppressContentEditableWarning
            tabIndex={readOnly ? -1 : 0}
            className={`resp-editor-surface${isEmpty ? " is-empty" : ""}`}
            data-placeholder={placeholder}
            onKeyDown={handleKeyDown}
            onKeyUp={inspectSelection}
            onMouseUp={inspectSelection}
            onPaste={handlePaste}
            onBeforeInput={(event) => {
              if (readOnly) event.preventDefault();
            }}
            onCompositionEnd={() => {
              if (!readOnly) emitChange();
            }}
            onInput={(event) => {
              if (!(event.nativeEvent as InputEvent).isComposing && !readOnly) emitChange();
            }}
            aria-invalid={isOverLimit || undefined}
          />
          {!readOnly && (
            <small
              className={`resp-editor-count${isOverLimit ? " is-over" : isGreenComplete ? " is-complete" : ""}`}
            >
              {charCount}
              {maxChars !== null ? `/${maxChars}` : ""}
            </small>
          )}
        </div>
      </div>

      <input type="hidden" name={name} value={value} />
      {!readOnly && (
        <textarea
          ref={validationRef}
          className="resp-editor-validation"
          value={plainText.trim()}
          onChange={() => {}}
          required={required}
          tabIndex={-1}
          aria-hidden="true"
          onInvalid={(event) => {
            event.preventDefault();
            setShowValidationError(true);
            editorRef.current?.focus();
          }}
        />
      )}
      {showValidationError && (isOverLimit || (required && isEmpty)) && (
        <small className="resp-validation-error" role="alert">
          {isOverLimit
            ? `Keep ${label.toLowerCase()} within ${maxChars} characters.`
            : `Please enter ${label.toLowerCase()}.`}
        </small>
      )}
    </div>
  );
}
