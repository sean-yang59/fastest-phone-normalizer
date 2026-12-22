// Throughput benchmark: repeats a mixed-format sample to N lines and
// times normalize() over all of them (excludes process startup / I/O).
import { normalize } from './main.ts';

const SAMPLE = [
  '+1 (415) 555-0132', '+86 138 0013 8000', '+44 (0)20 7123 4567',
  '0049 171 2345678', '+33 1 42 68 53 00', '+81 90-1234-5678',
  '+91 98765 43210', '01186 138 0013 8000', '+61 412 345 678',
  '+82 10-1234-5678', '+55 11 91234-5678', '+39 06 12345678',
  '555-0199', '+7 495 123 45 67', '020 7946 0958',
];
const N = Number(process.argv[2] || 240000);
const lines = new Array(N);
for (let i = 0; i < N; i++) lines[i] = SAMPLE[i % SAMPLE.length];
const t0 = process.hrtime.bigint();
let chars = 0;
for (let i = 0; i < N; i++) chars += normalize(lines[i]).length;
const ms = Number(process.hrtime.bigint() - t0) / 1e6;
console.log(`${N} lines in ${ms.toFixed(1)} ms ` +
  `(${(N / ms * 1000).toFixed(0)} lines/sec, ${(ms / N * 1000).toFixed(2)} us/line, output chars ${chars})`);
