import pdfWorkerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";
const workerDownloads = new Map<string, Promise<Blob>>();
async function preparePdfWorker(
  url: string,
  onProgress?: (message: string) => void,
): Promise<string> {
  if (typeof window === "undefined" || typeof Worker === "undefined") return url;
  onProgress?.("Loading PDF reader...");
  // Vite's dev worker transform must run in its own HTTP module context, not a Blob.
  if (import.meta.env?.DEV)
    return url + (url.includes("?") ? "&" : "?") + "worker_file&type=module";
  let download = workerDownloads.get(url);
  if (!download) {
    download = (async () => {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await fetch(url, {
            cache: attempt === 0 ? "force-cache" : "no-store",
          });
          if (
            response.status === 404 ||
            response.headers.get("content-type")?.includes("text/html")
          )
            throw Object.assign(
              new Error(
                "The PDF reader was updated. Refresh this page once and select your CV again.",
              ),
              { name: "CvReaderUpdateError" },
            );
          if (!response.ok)
            throw new Error("The PDF reader could not connect. Please retry scanning.");
          if (!response.body) return await response.blob();
          const reader = response.body.getReader(),
            parts: BlobPart[] = [];
          let loaded = 0;
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            parts.push(value.slice().buffer as ArrayBuffer);
            loaded += value.byteLength;
            onProgress?.(`Loading PDF reader... ${Math.round(loaded / 1024)} KB`);
          }
          return new Blob(parts, { type: "text/javascript" });
        } catch (error) {
          if ((error as Error).name === "CvReaderUpdateError" || attempt === 1) throw error;
          onProgress?.("Reconnecting PDF reader...");
        }
      }
      throw new Error("The PDF reader could not load. Retry scanning.");
    })().catch((error) => {
      workerDownloads.delete(url);
      throw error;
    });
    workerDownloads.set(url, download);
  }
  onProgress?.("Loading PDF reader...");
  return URL.createObjectURL(await download);
}

/** Read documents locally. CV contents are not sent to a third-party service. */
export async function readCvText(
  file: File,
  onProgress?: (message: string) => void,
): Promise<string> {
  if (/\.docx$/i.test(file.name)) {
    onProgress?.("Preparing Word reader...");
    const { unzip, strFromU8 } = await import("fflate");
    onProgress?.("Reading your Word document...");
    let totalSize = 0;
    const documentBytes = new Uint8Array(await file.arrayBuffer());
    const files = await new Promise<Record<string, Uint8Array>>((resolve, reject) =>
      unzip(
        documentBytes,
        {
          filter: (entry) => {
            if (!/^word\/(?:document|header\d*|footer\d*)\.xml$/.test(entry.name)) return false;
            totalSize += entry.originalSize;
            if (entry.originalSize > 8 * 1024 * 1024 || totalSize > 16 * 1024 * 1024)
              throw new Error(
                "This Word document is too large to scan. Please upload a smaller PDF or DOCX CV.",
              );
            return true;
          },
        },
        (error, files) => (error ? reject(error) : resolve(files)),
      ),
    );
    if (!files["word/document.xml"])
      throw new Error("This Word file could not be read. Please upload a readable PDF or DOCX CV.");
    return Object.entries(files)
      .sort(([a], [b]) =>
        a === "word/document.xml" ? -1 : b === "word/document.xml" ? 1 : a.localeCompare(b),
      )
      .map(([, data]) => {
        const xml = new DOMParser().parseFromString(strFromU8(data), "application/xml");
        if (xml.getElementsByTagName("parsererror").length)
          throw new Error("This Word file could not be read.");
        function textOf(node: Element): string {
          if (node.localName === "t") return node.textContent || "";
          if (["tab", "br", "cr"].includes(node.localName)) return "\n";
          const content = Array.from(node.children).map(textOf).join("");
          return content + (["p", "tc", "tr"].includes(node.localName) ? "\n" : "");
        }
        return textOf(xml.documentElement);
      })
      .join("\n");
  }
  if (/\.pdf$/i.test(file.name)) {
    onProgress?.("Preparing PDF reader...");
    const [pdfjs, pdfBytes] = await Promise.all([
      import("pdfjs-dist/legacy/build/pdf.mjs"),
      file.arrayBuffer().then((buf) => new Uint8Array(buf)),
    ]);

    const isDocumentError = (error: unknown) =>
      error instanceof Error &&
      /no readable text|up to 30 pages|password|encrypted/i.test(error.message);

    async function extractWithMode(mode: "blob" | "direct" | "inline"): Promise<string> {
      let workerUrl = "";
      let port: Worker | undefined;
      let worker: InstanceType<typeof pdfjs.PDFWorker> | undefined;
      try {
        if (mode === "blob") {
          workerUrl = await preparePdfWorker(pdfWorkerUrl, onProgress);
          pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
          if (workerUrl.startsWith("blob:") && typeof Worker !== "undefined") {
            port = new Worker(workerUrl, { type: "module" });
            worker = new pdfjs.PDFWorker({
              port,
            } as unknown as ConstructorParameters<typeof pdfjs.PDFWorker>[0]);
          }
        } else if (mode === "direct") {
          if (typeof window === "undefined" || typeof Worker === "undefined") {
            throw new Error("Web Worker unavailable.");
          }
          const absoluteUrl = new URL(
            import.meta.env?.DEV
              ? pdfWorkerUrl + (pdfWorkerUrl.includes("?") ? "&" : "?") + "worker_file&type=module"
              : pdfWorkerUrl,
            window.location.href,
          ).href;
          pdfjs.GlobalWorkerOptions.workerSrc = absoluteUrl;
          port = new Worker(absoluteUrl, { type: "module" });
          worker = new pdfjs.PDFWorker({
            port,
          } as unknown as ConstructorParameters<typeof pdfjs.PDFWorker>[0]);
        } else {
          // In-thread fallback for devices/browsers where module Web Workers are blocked.
          const inlineUrl =
            typeof window === "undefined"
              ? pdfWorkerUrl
              : new URL(
                  import.meta.env?.DEV
                    ? pdfWorkerUrl +
                        (pdfWorkerUrl.includes("?") ? "&" : "?") +
                        "worker_file&type=module"
                    : pdfWorkerUrl,
                  window.location.href,
                ).href;
          const workerModule = await import(/* @vite-ignore */ inlineUrl);
          (globalThis as Record<string, unknown>).pdfjsWorker = workerModule;
          pdfjs.GlobalWorkerOptions.workerSrc = inlineUrl;
        }

        onProgress?.("Opening your PDF...");
        const workerFailure = port
          ? new Promise<never>((_resolve, reject) => {
              port!.addEventListener(
                "error",
                () =>
                  reject(
                    new Error(
                      "The PDF reader could not start on this device. Retry scanning or upload a DOCX CV.",
                    ),
                  ),
                { once: true },
              );
              port!.addEventListener(
                "messageerror",
                () =>
                  reject(
                    new Error("The PDF reader connection was interrupted. Please retry scanning."),
                  ),
                { once: true },
              );
            })
          : undefined;
        const task = pdfjs.getDocument({
          data: pdfBytes.slice(),
          useSystemFonts: true,
          ...(worker ? { worker } : {}),
        });
        try {
          const doc = await (workerFailure
            ? Promise.race([task.promise, workerFailure])
            : task.promise);
          if (doc.numPages > 30)
            throw new Error("Scanning supports CVs up to 30 pages. Please upload a shorter CV.");
          const pages: string[] = [];
          for (let n = 1; n <= doc.numPages; n++) {
            onProgress?.(`Reading PDF page ${n} of ${doc.numPages}...`);
            const page = await doc.getPage(n);
            try {
              const content = await page.getTextContent();
              let text = "",
                y: number | undefined,
                right: number | undefined;
              for (const item of content.items) {
                if (!("str" in item)) continue;
                if (!item.str.trim() && !item.hasEOL) continue;
                const nextY = Array.isArray(item.transform) ? item.transform[5] : 0;
                const nextX = Array.isArray(item.transform) ? item.transform[4] : 0;
                const fontSize = Array.isArray(item.transform) ? Math.abs(item.transform[0]) : 10;
                const sameLine =
                  y !== undefined && Math.abs(nextY - y) <= 3 && !text.endsWith("\n");
                if (y !== undefined && !sameLine && !text.endsWith("\n")) text += "\n";
                // Preserve table columns instead of joining degree, institution and year.
                if (
                  sameLine &&
                  right !== undefined &&
                  item.str.trim() &&
                  nextX - right > Math.max(18, fontSize * 1.8)
                )
                  text += " | ";
                text += item.str + (item.hasEOL ? "\n" : " ");
                y = nextY;
                right = nextX + (item.width || 0);
              }
              pages.push(text);
            } finally {
              page.cleanup();
            }
          }
          const text = pages.join("\n");
          if (text.trim().length < 20)
            throw new Error(
              "This CV has no readable text. Please upload a text-based PDF or DOCX CV.",
            );
          return text;
        } finally {
          await task.destroy().catch(() => {});
        }
      } finally {
        worker?.destroy();
        port?.terminate();
        if (workerUrl.startsWith("blob:")) URL.revokeObjectURL(workerUrl);
      }
    }

    const modes: Array<"blob" | "direct" | "inline"> =
      typeof window === "undefined" || typeof Worker === "undefined"
        ? ["inline"]
        : ["blob", "direct", "inline"];
    let lastError: unknown;
    for (const mode of modes) {
      try {
        return await extractWithMode(mode);
      } catch (error) {
        if (isDocumentError(error)) throw error;
        lastError = error;
        if (mode !== "inline") onProgress?.("Switching PDF reader mode...");
      }
    }
    throw lastError instanceof Error
      ? lastError
      : new Error("Unable to scan this PDF CV. Please retry or upload a DOCX CV.");
  }
  throw new Error(
    "Please upload a text-based PDF or DOCX CV; convert older DOC files to DOCX or PDF first.",
  );
}
