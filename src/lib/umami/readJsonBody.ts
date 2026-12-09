const MAX_BODY_BYTES = 64 * 1024;

export default async function readJsonBody(
  response: Response,
): Promise<unknown> {
  if (!response.body) throw new Error('Upstream response has no body');

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  const collector = new WritableStream<Uint8Array>({
    write(chunk) {
      totalBytes += chunk.byteLength;

      if (totalBytes > MAX_BODY_BYTES) {
        throw new Error('Upstream response is too large');
      }

      chunks.push(chunk);
    },
  });

  await response.body.pipeTo(collector);

  const bodyBytes = Buffer.concat(chunks);
  const text = new TextDecoder().decode(bodyBytes);

  return JSON.parse(text);
}
