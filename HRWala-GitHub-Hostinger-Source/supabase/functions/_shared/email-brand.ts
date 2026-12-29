const escape = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
/** Same image used by SiteHeader; absolute HTTPS URL works in email clients. */
export function emailBrandHeader(jobTitle = "") {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr><td width="150" valign="middle"><a href="https://www.hrwala.net" style="text-decoration:none"><img src="https://www.hrwala.net/assets/b7c26.png" width="150" height="44" alt="HRwala" style="display:block;width:150px;height:44px;object-fit:contain;border:0"></a></td>${jobTitle ? `<td width="22" valign="middle" style="padding:0 8px;color:#203450;font-size:18px">-</td><td valign="middle" style="font-family:Arial,sans-serif;font-size:16px;font-weight:600;line-height:1.45;color:#203450;overflow-wrap:anywhere">${escape(jobTitle)}</td>` : "<td></td>"}</tr></table>`;
}
