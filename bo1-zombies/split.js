// partjoin: files over 20 MiB are stored in this repository as <path>.part1, <path>.part2, ... (jsDelivr serves no single
// file over 20 MB), and split.json (this folder) lists them: path -> [parts, size]. This module wraps fetch so that a
// request for such a file gets the parts put back together, byte for byte:
//   - a whole request: one 200 response with the joined bytes and their Content-Length;
//   - a resume (Range: bytes=<offset>-): only the parts from that offset on, 206 with Content-Range, exactly as the
//     download worker checks it (Content-Range and Content-Length === entry.size - offset).
// Integrity is untouched: the caller still checks the SHA-256 of the whole file against its manifest.
// Imported by download-worker.js (the Ascension pack) and by artifacts/KisakBlack-web.mjs (the WebGPU pipeline seed), so
// it runs in the page, in the page's workers and in the engine's pthread alike. Anything that is not a split file, and
// any lookup that fails, is passed to the original fetch unchanged.
const REAL = globalThis.fetch.bind(globalThis);
const BASE = new URL('.', import.meta.url);
const name = input => typeof input === 'string' ? input : input instanceof URL ? input.href : input?.url ?? String(input);
let index; // Promise<{ chunk, files: Map<path, [parts, size]> }>, read once per page or worker
function splitIndex() {
  return index ??= REAL(new URL('split.json', BASE).href).then(r => r.ok ? r.json() : null)
    .then(m => ({ chunk: Number(m?.chunk) || 20 * 1024 * 1024, files: new Map(Object.entries(m?.files ?? {})) }))
    .catch(() => ({ chunk: 20 * 1024 * 1024, files: new Map() }));
}
async function splitTarget(input) {
  try {
    const url = new URL(name(input), globalThis.location?.href ?? BASE.href);
    if (!url.href.startsWith(BASE.href)) return null;
    const rel = decodeURIComponent(url.pathname.slice(BASE.pathname.length));
    const split = await splitIndex(), entry = split.files.get(rel);
    return entry ? { url, entry, chunk: split.chunk } : null;
  } catch { return null; }
}
function partUrl(url, k) {
  const part = new URL(url); part.search = ''; part.hash = ''; part.pathname += '.part' + k; return part.href;
}
async function joinSplit({ url, entry, chunk }, input, init) {
  const [count, size] = entry;
  const headers = new Headers(init?.headers ?? (typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined));
  const range = headers.get('range');
  let start = 0, end = size - 1;
  const match = range && /^bytes=(\d+)-(\d*)$/i.exec(range.trim());
  if (match) { start = Number(match[1]); if (match[2]) end = Math.min(size - 1, Number(match[2])); }
  if (!(start >= 0 && start < size && end >= start)) return new Response(null, { status: 416 });
  const first = Math.floor(start / chunk), last = Math.floor(end / chunk);
  const parts = await Promise.all(Array.from({ length: last - first + 1 }, (_, i) => {
    const k = first + i;
    return REAL(partUrl(url, k + 1), { cache: init?.cache, signal: init?.signal, credentials: init?.credentials })
      .then(r => { if (!r.ok) throw new Error(`part ${k + 1} of ${url.pathname}: HTTP ${r.status}`); return r.arrayBuffer(); });
  }));
  const out = new Uint8Array(end - start + 1);
  let at = 0;
  for (let i = 0; i < parts.length; ++i) {
    const k = first + i, part = new Uint8Array(parts[i]), partStart = k * chunk;
    if (partStart + part.length > size) throw new Error(`${url.pathname}: part ${k + 1} is past the file's size`);
    const from = Math.max(0, start - partStart), to = Math.min(part.length, end + 1 - partStart);
    if (to > from) { out.set(part.subarray(from, to), at); at += to - from; }
  }
  if (at !== out.length) throw new Error(`${url.pathname}: its parts gave ${at} of ${out.length} bytes`);
  const partial = start !== 0 || end !== size - 1;
  const responseHeaders = new Headers({ 'Content-Type': 'application/octet-stream', 'Content-Length': String(out.length) });
  if (partial) responseHeaders.set('Content-Range', `bytes ${start}-${end}/${size}`);
  return new Response(out, { status: partial ? 206 : 200, headers: responseHeaders });
}
globalThis.fetch = async function fetch(input, init) {
  const target = await splitTarget(input);
  return target ? joinSplit(target, input, init) : REAL(input, init);
};
