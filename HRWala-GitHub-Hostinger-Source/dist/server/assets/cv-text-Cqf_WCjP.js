// src/job-portal/cv-text.ts
/** Read documents locally. CV contents are not sent to a third-party service. */
async function readCvText(file) {
	if (/\.docx$/i.test(file.name)) {
		const { unzipSync, strFromU8 } = await import("fflate");
		let totalSize = 0;
		const files = unzipSync(new Uint8Array(await file.arrayBuffer()), { filter: (entry) => {
			if (!/^word\/(?:document|header\d*|footer\d*)\.xml$/.test(entry.name)) return false;
			totalSize += entry.originalSize;
			if (entry.originalSize > 8388608 || totalSize > 16777216) throw new Error("This Word document is too large to read for autofill. You can still enter your details manually.");
			return true;
		} });
		if (!files["word/document.xml"]) throw new Error("This Word file could not be read. You can still create your profile and enter details manually.");
		return Object.entries(files).sort(([a], [b]) => a === "word/document.xml" ? -1 : b === "word/document.xml" ? 1 : a.localeCompare(b)).map(([, data]) => {
			const xml = new DOMParser().parseFromString(strFromU8(data), "application/xml");
			if (xml.getElementsByTagName("parsererror").length) throw new Error("This Word file could not be read.");
			function textOf(node) {
				if (node.localName === "t") return node.textContent || "";
				if ([
					"tab",
					"br",
					"cr"
				].includes(node.localName)) return "\n";
				return Array.from(node.children).map(textOf).join("") + ([
					"p",
					"tc",
					"tr"
				].includes(node.localName) ? "\n" : "");
			}
			return textOf(xml.documentElement);
		}).join("\n");
	}
	if (/\.pdf$/i.test(file.name)) {
		const pdfjs = await import("pdfjs-dist");
		const { default: workerUrl } = await import("./pdf.worker.min-ncqCZ6qm.js");
		pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
		const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
		try {
			const doc = await task.promise;
			if (doc.numPages > 30) throw new Error("Autofill supports CVs up to 30 pages. You can still enter your details manually.");
			const pages = [];
			for (let n = 1; n <= doc.numPages; n++) {
				const page = await doc.getPage(n);
				const content = await page.getTextContent();
				let text = "", y, right;
				for (const item of content.items) {
					if (!("str" in item)) continue;
					if (!item.str.trim() && !item.hasEOL) continue;
					const nextY = item.transform[5];
					const sameLine = y !== void 0 && Math.abs(nextY - y) <= 3 && !text.endsWith("\n");
					if (y !== void 0 && !sameLine && !text.endsWith("\n")) text += "\n";
					if (sameLine && right !== void 0 && item.str.trim() && item.transform[4] - right > Math.max(18, Math.abs(item.transform[0]) * 1.8)) text += " | ";
					text += item.str + (item.hasEOL ? "\n" : " ");
					y = nextY;
					right = item.transform[4] + item.width;
				}
				pages.push(text);
				page.cleanup();
			}
			const text = pages.join("\n");
			if (text.trim().length < 20) throw new Error("This CV has no readable text. Upload a text-based PDF or DOCX for autofill, or enter your details manually.");
			return text;
		} finally {
			await task.destroy();
		}
	}
	throw new Error("Your CV is selected. For autofill, use a text-based PDF or DOCX; older DOC files can be kept and details entered manually.");
}
export { readCvText };
