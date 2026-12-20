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
          const response = await fetch(url, { cache: "force-cache" });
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
    const [pdfjs, workerUrl] = await Promise.all([
      import("pdfjs-dist/legacy/build/pdf.mjs"),
      preparePdfWorker(pdfWorkerUrl, onProgress),
    ]);
    onProgress?.("Opening your PDF...");
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
    const port = workerUrl.startsWith("blob:")
      ? new Worker(workerUrl, { type: "module" })
      : undefined;
    const worker = port
      ? new pdfjs.PDFWorker({ port } as unknown as ConstructorParameters<typeof pdfjs.PDFWorker>[0])
      : undefined;
    const workerFailure = port
      ? new Promise<never>((_resolve, reject) => {
          port.addEventListener(
            "error",
            () =>
              reject(
                new Error(
                  "The PDF reader could not start on this device. Retry scanning or upload a DOCX CV.",
                ),
              ),
            { once: true },
          );
          port.addEventListener(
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
      data: new Uint8Array(await file.arrayBuffer()),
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
        const content = await page.getTextContent();
        let text = "",
          y: number | undefined,
          right: number | undefined;
        for (const item of content.items) {
          if (!("str" in item)) continue;
          if (!item.str.trim() && !item.hasEOL) continue;
          const nextY = item.transform[5];
          const sameLine = y !== undefined && Math.abs(nextY - y) <= 3 && !text.endsWith("\n");
          if (y !== undefined && !sameLine && !text.endsWith("\n")) text += "\n";
          // Preserve table columns instead of joining degree, institution and year.
          if (
            sameLine &&
            right !== undefined &&
            item.str.trim() &&
            item.transform[4] - right > Math.max(18, Math.abs(item.transform[0]) * 1.8)
          )
            text += " | ";
          text += item.str + (item.hasEOL ? "\n" : " ");
          y = nextY;
          right = item.transform[4] + item.width;
        }
        pages.push(text);
        page.cleanup();
      }
      const text = pages.join("\n");
      if (text.trim().length < 20)
        throw new Error("This CV has no readable text. Please upload a text-based PDF or DOCX CV.");
      return text;
    } finally {
      try {
        await task.destroy();
      } finally {
        worker?.destroy();
        port?.terminate();
        if (workerUrl.startsWith("blob:")) URL.revokeObjectURL(workerUrl);
      }
    }
  }
  throw new Error(
    "Please upload a text-based PDF or DOCX CV; convert older DOC files to DOCX or PDF first.",
  );
}
