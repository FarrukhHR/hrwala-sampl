import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { zipSync, strToU8 } from "fflate";
const source = readFileSync(
  new URL("../src/job-portal/application-cv-file.ts", import.meta.url),
  "utf8",
);
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { applicationCvFormat } = await import(
  `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`
);
const docx = zipSync({ "word/document.xml": strToU8("<document>CV</document>") });
for (const [name, data, extension, contentType] of [
  ["resume.pdf", "%PDF-1.7\n", "pdf", "application/pdf"],
  [
    "resume.DOCX",
    docx,
    "docx",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  [
    "resume.doc",
    new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]),
    "doc",
    "application/msword",
  ],
])
  assert.deepEqual(await applicationCvFormat(new File([data], name)), { extension, contentType });
for (const [name, data] of [
  ["fake.pdf", "hello"],
  ["fake.docx", "hello"],
  ["fake.doc", "hello"],
  ["resume.exe", "%PDF-1.7"],
  ["empty.pdf", ""],
])
  await assert.rejects(applicationCvFormat(new File([data], name)));
await assert.rejects(applicationCvFormat(new File([new Uint8Array(4194305)], "large.pdf")), /4 MB/);
console.log(
  "Application CV checks passed: PDF/Word formats, extensions, MIME types, empty, invalid and oversize files.",
);
