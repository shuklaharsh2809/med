/// <reference types="node" />
import { readFileSync } from 'node:fs';

import { en, type TextKey } from './en';
import { hi } from './hi';
import { translate } from './translate';

const keys = Object.keys(en) as TextKey[];
const copyDoc = readFileSync('docs/COPY.md', 'utf8');
const documented = [...copyDoc.matchAll(/^\| `([\w.]+)` \| (.+?) \| (.+?) \|$/gm)];

test('docs/COPY.md and the code have the same wording', () => {
  const fromDocs = documented.map(([, key, english, hindi]) => [key, english, hindi]);
  expect(keys.map((key) => [key, en[key], hi[key]])).toEqual(fromDocs);
});

test('both languages use the same placeholders', () => {
  const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
  for (const key of keys) expect([key, placeholders(hi[key])]).toEqual([key, placeholders(en[key])]);
});

test('no text blames the patient or gives dose advice', () => {
  const banned = /missed|forgot|double dose|take it now|skip|छूट गई|भूल गए/i;
  for (const key of keys) {
    if (key === 'app.tagline') continue;
    expect(en[key]).not.toMatch(banned);
    expect(hi[key]).not.toMatch(banned);
  }
});

test('fills in values, and fails loudly when one is absent', () => {
  expect(translate('en', 'stock.low', { days: 3 })).toBe('Low stock: about 3 days left');
  expect(() => translate('en', 'stock.low')).toThrow('days');
});
