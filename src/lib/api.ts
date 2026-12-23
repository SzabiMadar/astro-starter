/** Közös válaszok az API-végpontokhoz: az API-válasz sosem kerülhet gyorsítótárba. */
const noStore = { 'Cache-Control': 'no-store' };

export const json = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: noStore });

/** 303: a böngésző az elküldött űrlap után GET kéréssel nyitja meg a céloldalt. */
export const seeOther = (location: string) =>
  new Response(null, { status: 303, headers: { ...noStore, Location: location } });

/** A fetch JSON-t kér; a JavaScript nélkül küldött űrlap oldalt vár. */
export const wantsJson = (request: Request) => (request.headers.get('accept') ?? '').includes('application/json');

export class BodyTooLargeError extends Error {}

/**
 * Űrlapadat beolvasása mérethatárral. A Content-Length elhagyható vagy hamisítható,
 * ezért a ténylegesen beérkező bájtokat számolja.
 */
export async function readForm(request: Request, maxBytes: number): Promise<FormData> {
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  const reader = (request.body as ReadableStream<Uint8Array<ArrayBuffer>> | null)?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new BodyTooLargeError();
    }
    chunks.push(value);
  }
  const type = request.headers.get('content-type') ?? '';
  return new Response(new Blob(chunks), { headers: { 'Content-Type': type } }).formData();
}
