// Inline Bible references in text are written as [[Book c:v]].
// (The sample quarterly that used to live here was replaced by the live official quarter: see lib/sabbathSchool.ts.)

/** Splits text into plain and [[ref]] segments. */
export function splitRefs(text: string): { text: string; ref?: string }[] {
  const out: { text: string; ref?: string }[] = [];
  const re = /\[\[([^\]]+)\]\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[1], ref: m[1] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}
