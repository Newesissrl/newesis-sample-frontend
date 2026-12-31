// Pages are written with html`...`: every value is escaped, unless it was
// written with html`...` too.
class Raw {
  constructor(text) {
    this.text = text;
  }
  toString() {
    return this.text;
  }
}

const CHARS = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export const escape = (value) =>
  String(value).replace(/[&<>"']/g, (char) => CHARS[char]);

/** Only for markup of this site, never for a content. */
export const raw = (text) => new Raw(text);

const print = (value) => {
  if (value == null || value === false || value === true) return "";
  if (Array.isArray(value)) return value.map(print).join("");
  return value instanceof Raw ? value.text : escape(value);
};

export const html = (strings, ...values) =>
  raw(strings.reduce((out, part, i) => out + print(values[i - 1]) + part));
