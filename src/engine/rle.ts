export function rleEncode(data: Uint8Array): Uint8Array {
  if (data.length === 0) return new Uint8Array(0);

  // First pass: count output pairs
  let pairCount = 0;
  let i = 0;
  while (i < data.length) {
    const value = data[i];
    let count = 1;
    while (i + count < data.length && data[i + count] === value) {
      count++;
    }
    // Split runs longer than 255
    pairCount += Math.ceil(count / 255);
    i += count;
  }

  // Second pass: write output
  const encoded = new Uint8Array(pairCount * 2);
  let writeIdx = 0;
  i = 0;
  while (i < data.length) {
    const value = data[i];
    let count = 1;
    while (i + count < data.length && data[i + count] === value) {
      count++;
    }
    let remaining = count;
    while (remaining > 0) {
      const chunk = Math.min(remaining, 255);
      encoded[writeIdx++] = value;
      encoded[writeIdx++] = chunk;
      remaining -= chunk;
    }
    i += count;
  }

  return encoded;
}

export function rleDecode(encoded: Uint8Array, length: number): Uint8Array {
  const result = new Uint8Array(length);
  let writeIdx = 0;

  for (let i = 0; i < encoded.length; i += 2) {
    const value = encoded[i];
    const count = encoded[i + 1];
    if (value !== 0) {
      for (let j = 0; j < count; j++) {
        result[writeIdx + j] = value;
      }
    }
    writeIdx += count;
  }

  return result;
}
