# Fastest Phone Normalizer

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/sean-yang59/fastest-phone-normalizer/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984/sean-yang59/fastest-phone-normalizer/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984)

Entry for the [make.fun](https://make.fun) bounty "Fastest Phone
Normalizer":
https://make.fun/bounty/u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984

## What it does

`main.ts` (Node 22, ESM, no dependencies, offline) reads messy
international phone numbers, one per line, and writes one line per
input: the E.164 form (`+<calling code><national number>`) or
`INVALID`.

Grading I/O per the competition bundle: the program reads the only
file in `/input` (`/input/<id>.in`, or `$MAKEFUN_INPUT_DIR`) and
writes `/output/<id>.out` (or `$MAKEFUN_OUTPUT_DIR`). When the input
directory has no `.in` file (local use), it falls back to
stdin -> stdout:

```sh
printf '+44 (0)20 7946 0958\n415 555 2671\n020 7946 0958\n' | node main.ts
# +442079460958
# +14155552671
# INVALID
```

## Rules implemented

Exactly the bundle's seven-step reading rule and 46 calling-code
table (each code with its trunk prefix and allowed national
lengths); a number under any other calling code is `INVALID`:

1. Extension tail (`x` / `ext` / `ext.` / `extension` / `#` +
   1-6 digits) is dropped; any other letter/`#` tail is `INVALID`.
2. Number part may hold digits, one leading `+`, and noise
   (space, tab, `-`, `.`, `/`, brackets); anything else `INVALID`.
3. Prefix: `+`, `00`, `011`, bare trunk `0` -> `INVALID`, bare
   10-digit North American number, otherwise bare calling code.
   Only one prefix is taken (`00044...`, `+001...` are `INVALID`).
4. Calling code must be in the 46-code table.
5. One trunk `0` dropped where the table gives trunk `0`.
6. National length must match the table; no leading `0` except
   Italy (+39); +1 national numbers start with 2-9.
7. Answer is `+` + calling code + national number.

## Files

- `main.ts` — the entry (also exports `normalize()` / `convert()`).
- `test.js` — self-test: spec examples plus generated per-country
  valid/trunk/invalid-length cases for all 46 codes. `node test.js`
- `bench.js` — throughput benchmark. `node bench.js [lines]`
- `LICENSE` — MIT (SPDX-License-Identifier: MIT).
- `package.json` — ESM (`"type": "module"`), Node >= 22.
- `.makefun/owner.json` — make.fun claim file naming the entrant
  wallet.

## Verification

Against the kit's public examples (2026-12-22, Node v24 locally;
grader runs Node 22.23.4):

- `ex1-brief`, `ex2-rules`, `ex3-countries`: exact match.
- `p1-practice` (52,000 lines): **52,000/52,000 exact match**,
  ~0.34-0.44 s wall per full run including process startup on the
  build VM (test cap is 1.9 s).
- Self-test: 243/243 (`node test.js`).
