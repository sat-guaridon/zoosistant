/* Автономный генератор QR (byte-mode, ECC L, версии 1–6). Без внешних сервисов. */

const ECC_PER_BLOCK = [7, 10, 15, 20, 26, 18];
const NUM_BLOCKS = [1, 1, 1, 1, 1, 2];
const TOTAL_CODEWORDS = [26, 44, 70, 100, 134, 172];
const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(function initGF() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x; LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();

const mul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

function rsDivisor(degree) {
  const result = new Uint8Array(degree);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = mul(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = mul(root, 2);
  }
  return result;
}

function rsRemainder(data, divisor) {
  const result = new Uint8Array(divisor.length);
  for (const b of data) {
    const factor = b ^ result[0];
    result.copyWithin(0, 1);
    result[result.length - 1] = 0;
    for (let i = 0; i < result.length; i++) result[i] ^= mul(divisor[i], factor);
  }
  return result;
}

function encodeBytes(bytes) {
  let version = -1;
  for (let v = 0; v < 6; v++) {
    const dataCw = TOTAL_CODEWORDS[v] - ECC_PER_BLOCK[v] * NUM_BLOCKS[v];
    if (bytes.length + 2 <= dataCw) { version = v; break; }
  }
  if (version < 0) return null;

  const dataCw = TOTAL_CODEWORDS[version] - ECC_PER_BLOCK[version] * NUM_BLOCKS[version];
  const bits = [];
  const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  push(4, 4);
  push(bytes.length, 8);
  bytes.forEach((b) => push(b, 8));
  const capacity = dataCw * 8;
  push(0, Math.min(4, capacity - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    data.push(byte);
  }
  const pads = [0xec, 0x11];
  let pi = 0;
  while (data.length < dataCw) data.push(pads[pi++ % 2]);

  const blocks = NUM_BLOCKS[version];
  const eccLen = ECC_PER_BLOCK[version];
  const shortLen = Math.floor(dataCw / blocks);
  const numLong = dataCw % blocks;
  const divisor = rsDivisor(eccLen);
  const dataBlocks = [];
  const eccBlocks = [];
  let offset = 0;
  for (let i = 0; i < blocks; i++) {
    const len = shortLen + (i >= blocks - numLong ? 1 : 0);
    const chunk = data.slice(offset, offset + len);
    offset += len;
    dataBlocks.push(chunk);
    eccBlocks.push(rsRemainder(chunk, divisor));
  }
  const result = [];
  const maxData = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxData; i++) {
    dataBlocks.forEach((b) => { if (i < b.length) result.push(b[i]); });
  }
  for (let i = 0; i < eccLen; i++) eccBlocks.forEach((b) => result.push(b[i]));
  return { version: version + 1, codewords: result };
}

function buildMatrix(version, codewords, mask) {
  const size = version * 4 + 17;
  const modules = Array.from({ length: size }, () => new Array(size).fill(false));
  const reserved = Array.from({ length: size }, () => new Array(size).fill(false));

  const setFn = (x, y, dark) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    modules[y][x] = dark; reserved[y][x] = true;
  };

  const finder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        setFn(cx + dx, cy + dy, dist !== 2 && dist <= 3);
      }
    }
  };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);

  for (let i = 0; i < size; i++) {
    if (!reserved[6][i]) setFn(i, 6, i % 2 === 0);
    if (!reserved[i][6]) setFn(6, i, i % 2 === 0);
  }

  const positions = ALIGN[version - 1];
  positions.forEach((cy) => positions.forEach((cx) => {
    const nearCorner = (cx === 6 && cy === 6) || (cx === 6 && cy === size - 7) || (cx === size - 7 && cy === 6);
    if (nearCorner) return;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        setFn(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }
  }));

  // reserve format areas
  for (let i = 0; i < 9; i++) {
    if (!reserved[8][i]) setFn(i, 8, false);
    if (!reserved[i][8]) setFn(8, i, false);
  }
  for (let i = 0; i < 8; i++) {
    setFn(size - 1 - i, 8, false);
    setFn(8, size - 1 - i, false);
  }
  setFn(8, size - 8, true); // dark module

  // data placement
  let bitIndex = 0;
  const totalBits = codewords.length * 8;
  const getBit = (i) => (i < totalBits ? (codewords[i >>> 3] >>> (7 - (i & 7))) & 1 : 0);
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      const y = upward ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        if (reserved[y][x]) continue;
        let dark = getBit(bitIndex) === 1;
        bitIndex++;
        const invert =
          mask === 0 ? (x + y) % 2 === 0 :
          mask === 1 ? y % 2 === 0 :
          mask === 2 ? x % 3 === 0 :
          mask === 3 ? (x + y) % 3 === 0 :
          mask === 4 ? (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0 :
          mask === 5 ? ((x * y) % 2) + ((x * y) % 3) === 0 :
          mask === 6 ? (((x * y) % 2) + ((x * y) % 3)) % 2 === 0 :
          (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
        if (invert) dark = !dark;
        modules[y][x] = dark;
      }
    }
    upward = !upward;
  }

  // format info: ECC L (=01) + mask
  const formatData = (1 << 3) | mask;
  let rem = formatData;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const formatBits = ((formatData << 10) | rem) ^ 0x5412;
  const bit = (i) => ((formatBits >>> i) & 1) === 1;

  for (let i = 0; i <= 5; i++) modules[8][i] = bit(i);
  modules[8][7] = bit(6);
  modules[8][8] = bit(7);
  modules[7][8] = bit(8);
  for (let i = 9; i < 15; i++) modules[14 - i][8] = bit(i);
  for (let i = 0; i < 8; i++) modules[size - 1 - i][8] = bit(i);
  for (let i = 8; i < 15; i++) modules[8][size - 15 + i] = bit(i);
  modules[size - 8][8] = true;

  return modules;
}

function penalty(m) {
  const n = m.length;
  let score = 0;
  const runScore = (line) => {
    let s = 0, run = 1;
    for (let i = 1; i < line.length; i++) {
      if (line[i] === line[i - 1]) run++;
      else { if (run >= 5) s += run - 2; run = 1; }
    }
    if (run >= 5) s += run - 2;
    return s;
  };
  for (let y = 0; y < n; y++) score += runScore(m[y]);
  for (let x = 0; x < n; x++) score += runScore(m.map((r) => r[x]));
  for (let y = 0; y < n - 1; y++) {
    for (let x = 0; x < n - 1; x++) {
      const c = m[y][x];
      if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) score += 3;
    }
  }
  let dark = 0;
  m.forEach((r) => r.forEach((c) => { if (c) dark++; }));
  const ratio = (dark * 100) / (n * n);
  score += Math.floor(Math.abs(ratio - 50) / 5) * 10;
  return score;
}

export function makeQr(text) {
  const bytes = Array.from(new TextEncoder().encode(text));
  const encoded = encodeBytes(bytes);
  if (!encoded) return null;
  let best = null, bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const m = buildMatrix(encoded.version, encoded.codewords, mask);
    const s = penalty(m);
    if (s < bestScore) { bestScore = s; best = m; }
  }
  return best;
}

export function renderQr(canvas, text, dark = '#14202B') {
  const matrix = makeQr(text);
  if (!matrix) return false;
  const quiet = 4;
  const total = matrix.length + quiet * 2;
  const scale = Math.max(2, Math.floor(432 / total));
  canvas.width = total * scale;
  canvas.height = total * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = dark;
  for (let y = 0; y < matrix.length; y++) {
    for (let x = 0; x < matrix.length; x++) {
      if (matrix[y][x]) ctx.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale);
    }
  }
  return true;
}