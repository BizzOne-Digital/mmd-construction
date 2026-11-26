/** Normalizes a Buffer / BSON Binary returned by lean() queries into a Node Buffer. */
export function toBuffer(data: unknown): Buffer {
  if (Buffer.isBuffer(data)) return data;
  const d = data as { buffer?: ArrayBufferLike | Buffer; value?: (asRaw?: boolean) => Buffer };
  if (d?.buffer) return Buffer.isBuffer(d.buffer) ? d.buffer : Buffer.from(d.buffer as ArrayBuffer);
  if (data instanceof Uint8Array) return Buffer.from(data);
  throw new Error("Unsupported binary payload");
}
