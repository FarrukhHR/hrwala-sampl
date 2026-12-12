/** Compact automatic status updates without changing the stored message. */
export function compactApplicationStatusCopy(body: string): string {
  return body.replace(/\r/g, '')
    .replace(/^Application update:[^\n]*\n+/, '')
    .replace(/(Best regards,?)[ \t]*\n+[ \t]*/gi, '$1 ')
    .replace(/\n[ \t]*\n+/g, '\n')
    .trim();
}
