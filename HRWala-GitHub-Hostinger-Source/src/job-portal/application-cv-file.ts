/** Keep application attachment type and storage extension consistent. */
export async function applicationCvFormat(file: File) {
  if (!file.size || file.size > 4 * 1024 * 1024) throw new Error("Choose a CV up to 4 MB.");
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (/\.pdf$/i.test(file.name) && new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-")
    return { extension: "pdf", contentType: "application/pdf" };
  if (
    /\.docx$/i.test(file.name) &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 3 &&
    bytes[3] === 4
  )
    return {
      extension: "docx",
      contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
  if (
    /\.doc$/i.test(file.name) &&
    [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1].every((byte, i) => bytes[i] === byte)
  )
    return { extension: "doc", contentType: "application/msword" };
  throw new Error("Please choose a valid PDF or Word CV (.pdf, .docx, .doc).");
}
