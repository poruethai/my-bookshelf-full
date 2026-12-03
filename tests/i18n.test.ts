import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LANGUAGES, isLanguage, translate } from '@/i18n';
import { en } from '@/i18n/en';
import { th } from '@/i18n/th';

describe('i18n', () => {
  it('has the same keys and placeholders in every language', () => {
    assert.deepEqual(Object.keys(en).sort(), Object.keys(th).sort());
    const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
    for (const key of Object.keys(th) as (keyof typeof th)[]) {
      assert.equal(vars(en[key]), vars(th[key]), `placeholders differ for ${key}`);
    }
  });

  it('interpolates values and switches language', () => {
    assert.equal(translate('shelf.subtitleCount', { books: 3, shelves: 2 }, 'en'), '3 books on 2 shelves');
    assert.equal(translate('shelf.subtitleCount', { books: 3, shelves: 2 }, 'th'), 'หนังสือ 3 เล่ม บน 2 ชั้น');
    assert.ok(LANGUAGES.every(isLanguage));
    assert.equal(isLanguage('fr'), false);
  });
});

describe('default shelf name', () => {
  it('follows the current language until the user renames it', async () => {
    const { shelfDisplayName } = await import('@/i18n');
    assert.equal(shelfDisplayName('ชั้นหลัก', 'en'), 'Main shelf');
    assert.equal(shelfDisplayName('Main shelf', 'th'), 'ชั้นหลัก');
    assert.equal(shelfDisplayName('นิยายของฉัน', 'en'), 'นิยายของฉัน');
  });
});
