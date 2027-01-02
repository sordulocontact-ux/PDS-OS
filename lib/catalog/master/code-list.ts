/** The codes of a pasted list: one a line, or separated by tabs, commas or
 * semicolons (a column or a row of a spreadsheet). */
export function splitCodeList(text: string): string[] {
  return text
    .split(/[\n\r\t;,]+/)
    .map((code) => code.trim())
    .filter(Boolean);
}
