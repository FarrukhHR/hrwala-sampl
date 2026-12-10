const corrections: Record<string, string> = {
  experiance: "experience",
  experince: "experience",
  expereince: "experience",
  requirments: "requirements",
  requiements: "requirements",
  responibilities: "responsibilities",
  responsibilites: "responsibilities",
  managment: "management",
  mangement: "management",
  profesional: "professional",
  proffesional: "professional",
  qualificaton: "qualification",
  qualificaiton: "qualification",
  recuitment: "recruitment",
  recrutiment: "recruitment",
  develpment: "development",
  developement: "development",
  softwere: "software",
  salery: "salary",
  benifits: "benefits",
  benfits: "benefits",
  oppertunity: "opportunity",
  opportunites: "opportunities",
  comunication: "communication",
  communciation: "communication",
  adminstration: "administration",
  administation: "administration",
  certifcation: "certification",
  certifcations: "certifications",
  educaton: "education",
  accouting: "accounting",
  availble: "available",
  seperate: "separate",
  definately: "definitely",
  recieve: "receive",
  recieved: "received",
  sucessful: "successful",
  succesful: "successful",
  adress: "address",
};
export function correctEnglishToken(word: string) {
  const value = corrections[word.toLowerCase()];
  return !value
    ? word
    : word === word.toUpperCase()
      ? value.toUpperCase()
      : /^[A-Z]/.test(word)
        ? value[0].toUpperCase() + value.slice(1)
        : value;
}
export function installInputAssistance() {
  const assist = (event: KeyboardEvent) => {
    if (event.key !== " " || event.isComposing || event.ctrlKey || event.metaKey || event.altKey)
      return;
    const input = event.target;
    if (
      !(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) ||
      input.readOnly ||
      input.disabled
    )
      return;
    if (input instanceof HTMLInputElement && !["text", "search"].includes(input.type)) return;
    if (
      /name|email|phone|contact|cnic|password|city|country|address|url|company|organization|institution/i.test(
        input.name || input.id || input.getAttribute("aria-label") || "",
      )
    )
      return;
    const start = input.selectionStart,
      end = input.selectionEnd;
    if (start === null || start !== end) return;
    const prefix = input.value.slice(0, start);
    const found = /([A-Za-z]+)$/.exec(prefix);
    if (!found) return;
    const replacement = correctEnglishToken(found[1]);
    if (replacement === found[1]) return;
    const value = prefix.slice(0, -found[1].length) + replacement + " " + input.value.slice(start);
    event.preventDefault();
    const setter = Object.getOwnPropertyDescriptor(
      input instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    const caret = start - found[1].length + replacement.length + 1;
    input.setSelectionRange(caret, caret);
  };
  document.addEventListener("keydown", assist, true);
  // Browser underlines plus conservative allowlist corrections; OS autocorrect stays off.
  const mark = (root: ParentNode) =>
    root
      .querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
        "textarea,input[type=text],input[type=search]",
      )
      .forEach((input) => {
        input.spellcheck = true;
        input.setAttribute("autocorrect", "off");
      });
  mark(document);
  const observer = new MutationObserver(() => mark(document));
  observer.observe(document.body, { childList: true, subtree: true });
}
