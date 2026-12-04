import { parse } from 'node-html-parser';

/** Extract only the existing, reviewed next/script analytics loader. Next stores
 * long children in UTF-8 length-prefixed Flight text records. Hash the exact
 * eventual script body, not its serialized RSC wrapper; never eval the stream. */
export function analyticsLoaderBodies(html) {
  const parts = [];
  for (const script of parse(html).querySelectorAll('script')) {
    const match = script.rawText.match(/^\s*self\.__next_f\.push\((\[[\s\S]*\])\);?\s*$/);
    if (!match) continue;
    const chunk = JSON.parse(match[1]);
    if (Array.isArray(chunk) && chunk[0] === 1 && typeof chunk[1] === 'string') parts.push(chunk[1]);
  }
  const flight = Buffer.from(parts.join(''), 'utf8'), texts = new Map(), models = [];
  let offset = 0;
  while (offset < flight.length) {
    if (flight[offset] === 10 || flight[offset] === 13) { offset++; continue; }
    const colon = flight.indexOf(58, offset);
    if (colon < 0) throw new Error('Invalid Flight record');
    const id = flight.subarray(offset, colon).toString('ascii');
    if (!/^[0-9a-f]*$/i.test(id)) throw new Error('Invalid Flight record ID');
    offset = colon + 1;
    if (flight[offset] === 84) {
      const comma = flight.indexOf(44, offset + 1);
      if (!id || comma < 0) throw new Error('Invalid Flight text');
      const hex = flight.subarray(offset + 1, comma).toString('ascii');
      if (!/^[0-9a-f]+$/i.test(hex)) throw new Error('Invalid Flight text length');
      const length = Number.parseInt(hex, 16); offset = comma + 1;
      if (!Number.isSafeInteger(length) || offset + length > flight.length) throw new Error('Truncated Flight text');
      texts.set(id, flight.subarray(offset, offset + length).toString('utf8')); offset += length; continue;
    }
    let end = flight.indexOf(10, offset); if (end < 0) end = flight.length;
    const payload = flight.subarray(offset, end).toString('utf8');
    try { models.push(JSON.parse(payload)); } catch { /* Import/hint/debug rows are not JSON models. */ }
    offset = end + 1;
  }
  const props = [];
  function walk(value) {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === 'object') {
      if (value.id === 'analytics-loader' && value.strategy === 'afterInteractive' && typeof value.children === 'string' && !value.src) props.push(value);
      Object.values(value).forEach(walk);
    }
  }
  models.forEach(walk);
  return [...new Set(props.map(({ children }) => {
    const reference = children.match(/^\$([0-9a-f]+)$/i);
    if (!reference) return children;
    const body = texts.get(reference[1]);
    if (typeof body !== 'string') throw new Error('Unresolved analytics-loader Flight text');
    return body;
  }))];
}
