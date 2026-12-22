// Fastest Phone Normalizer — make.fun bounty entry.
// Implements the official seven-step reading rule and the 46 calling-code
// table from the competition bundle exactly:
//   1. extension tail (x / ext / ext. / extension / # + 1-6 digits) dropped,
//      any other letter/# tail is INVALID
//   2. number part: digits, one leading +, noise space/tab/-/./(/) only
//   3. prefix: + / 00 / 011 / trunk-0 INVALID / bare 10-digit NANP /
//      bare calling code
//   4. calling code must be in the table
//   5. one trunk 0 dropped where the table says trunk 0
//   6. national length in table, no leading 0 (Italy +39 excepted),
//      +1 national starts 2-9
//   7. answer is +<code><national>, otherwise INVALID
// Grading I/O: reads the only file in /input (<id>.in), writes /output/<id>.out.
// Local fallback: stdin -> stdout when /input has no .in file.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

// code -> [trunk0 ? 1 : 0, length bitmask]
const TABLE = new Map([
  [1, [0, 1 << 10]],
  [20, [1, (1 << 8) | (1 << 9) | (1 << 10)]],
  [27, [1, 1 << 9]],
  [30, [0, 1 << 10]],
  [31, [1, 1 << 9]],
  [32, [1, (1 << 8) | (1 << 9)]],
  [33, [1, 1 << 9]],
  [34, [0, 1 << 9]],
  [39, [0, (1 << 6) | (1 << 7) | (1 << 8) | (1 << 9) | (1 << 10) | (1 << 11)]],
  [40, [1, 1 << 9]],
  [41, [1, 1 << 9]],
  [44, [1, (1 << 9) | (1 << 10)]],
  [45, [0, 1 << 8]],
  [46, [1, (1 << 7) | (1 << 8) | (1 << 9)]],
  [47, [0, 1 << 8]],
  [48, [0, 1 << 9]],
  [49, [1, (1 << 6) | (1 << 7) | (1 << 8) | (1 << 9) | (1 << 10) | (1 << 11)]],
  [51, [1, (1 << 8) | (1 << 9)]],
  [52, [0, 1 << 10]],
  [55, [1, (1 << 10) | (1 << 11)]],
  [56, [0, 1 << 9]],
  [60, [1, (1 << 8) | (1 << 9) | (1 << 10)]],
  [61, [1, 1 << 9]],
  [64, [1, (1 << 8) | (1 << 9) | (1 << 10)]],
  [65, [0, 1 << 8]],
  [66, [1, (1 << 8) | (1 << 9)]],
  [81, [1, (1 << 9) | (1 << 10)]],
  [82, [1, (1 << 8) | (1 << 9) | (1 << 10)]],
  [84, [1, (1 << 9) | (1 << 10)]],
  [86, [1, (1 << 10) | (1 << 11)]],
  [90, [1, 1 << 10]],
  [91, [1, 1 << 10]],
  [92, [1, (1 << 9) | (1 << 10)]],
  [94, [1, 1 << 9]],
  [212, [1, 1 << 9]],
  [234, [1, (1 << 8) | (1 << 10)]],
  [254, [1, 1 << 9]],
  [351, [0, 1 << 9]],
  [353, [1, (1 << 7) | (1 << 8) | (1 << 9)]],
  [380, [1, 1 << 9]],
  [420, [0, 1 << 9]],
  [852, [0, 1 << 8]],
  [886, [1, (1 << 8) | (1 << 9)]],
  [966, [1, 1 << 9]],
  [971, [1, (1 << 8) | (1 << 9)]],
  [972, [1, (1 << 8) | (1 << 9)]],
]);

const EXT_TAIL = /^(?:extension|ext\.|ext|x|#)[ \t]*\d{1,6}[ \t]*$/i;

export function normalize(line) {
  // Step 1: extension tail.
  let end = line.length;
  for (let i = 0; i < line.length; i++) {
    const c = line.charCodeAt(i);
    if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 35) {
      if (!EXT_TAIL.test(line.slice(i))) return 'INVALID';
      end = i;
      break;
    }
  }
  // Step 2: characters; collect digits, validate + placement.
  let digits = '';
  let plus = false;
  for (let i = 0; i < end; i++) {
    const c = line.charCodeAt(i);
    if (c >= 48 && c <= 57) digits += line[i];
    else if (c === 43) { // +
      if (plus || digits.length > 0) return 'INVALID';
      plus = true;
    } else if (c === 32 || c === 9 || c === 45 || c === 46 || c === 47 || c === 40 || c === 41) {
      // noise
    } else return 'INVALID';
  }
  if (!digits) return 'INVALID';

  // Step 3: international prefix.
  let rest;
  if (plus) rest = digits;
  else if (digits.startsWith('00')) rest = digits.slice(2);
  else if (digits.startsWith('011')) rest = digits.slice(3);
  else if (digits[0] === '0') return 'INVALID';
  else if (digits.length === 10 && digits[0] >= '2' && digits[0] <= '9') {
    return '+1' + digits;
  } else rest = digits;

  // Step 4: calling code (no table code prefixes another; none starts
  // with 0, so a second prefix like 00044 or +001 is INVALID).
  if (rest[0] === '0') return 'INVALID';
  let code = 0;
  let entry = null;
  for (let len = 3; len >= 1; len--) {
    if (rest.length <= len) continue;
    const cand = Number(rest.slice(0, len));
    const e = TABLE.get(cand);
    if (e) { code = cand; entry = e; rest = rest.slice(len); break; }
  }
  if (!entry) return 'INVALID';

  // Step 5: trunk prefix.
  if (entry[0] === 1 && rest[0] === '0') rest = rest.slice(1);

  // Step 6: national number.
  if (!(entry[1] & (1 << rest.length))) return 'INVALID';
  if (rest[0] === '0' && code !== 39) return 'INVALID';
  if (code === 1 && (rest[0] < '2' || rest[0] > '9')) return 'INVALID';

  // Step 7.
  return '+' + code + rest;
}

export function convert(text) {
  if (text === '') return '';
  const lines = text.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  const out = new Array(lines.length);
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (line.endsWith('\r')) line = line.slice(0, -1);
    out[i] = normalize(line);
  }
  return out.join('\n') + '\n';
}

function main() {
  const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  let inFile = null;
  try {
    const names = readdirSync(inDir).filter((n) => n.endsWith('.in'));
    if (names.length > 0) inFile = names[0];
  } catch { /* no input dir: local stdin mode */ }
  if (inFile) {
    const text = readFileSync(inDir + '/' + inFile, 'utf8');
    mkdirSync(outDir, { recursive: true });
    writeFileSync(outDir + '/' + inFile.slice(0, -3) + '.out', convert(text));
  } else {
    process.stdout.write(convert(readFileSync(0, 'utf8')));
  }
}

if (process.argv[1] && process.argv[1].endsWith('main.ts')) main();
