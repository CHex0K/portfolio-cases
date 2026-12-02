import { readFile } from 'node:fs/promises';

export async function imageInfo(file) {
  const bytes = await readFile(file);
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') {
    for (let position = 12; position + 8 <= bytes.length;) {
      const name = bytes.toString('ascii', position, position + 4);
      const length = bytes.readUInt32LE(position + 4), start = position + 8;
      if (name === 'VP8X') return { width: bytes.readUIntLE(start + 4, 3) + 1, height: bytes.readUIntLE(start + 7, 3) + 1, bytes: bytes.length };
      if (name === 'VP8 ') return { width: bytes.readUInt16LE(start + 6) & 0x3fff, height: bytes.readUInt16LE(start + 8) & 0x3fff, bytes: bytes.length };
      if (name === 'VP8L') {
        const size = bytes.readUInt32LE(start + 1);
        return { width: (size & 0x3fff) + 1, height: ((size >>> 14) & 0x3fff) + 1, bytes: bytes.length };
      }
      position += 8 + length + length % 2;
    }
  }
  if (bytes.subarray(1, 4).toString() === 'PNG') return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20), bytes: bytes.length };
  return { bytes: bytes.length };
}
