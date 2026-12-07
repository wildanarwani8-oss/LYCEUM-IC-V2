import assert from 'node:assert/strict';
import {LANGUAGE_META, MASTER_BLUEPRINTS} from '../src/types/studio.ts';
import {TRANSLATIONS} from '../src/i18n/translations.ts';

const EXPECTED = ['id', 'su', 'en', 'ar', 'zh', 'ja', 'ko', 'ru'].sort();

assert.deepEqual(Object.keys(LANGUAGE_META).sort(), EXPECTED, 'language metadata must expose all eight locales');
assert.deepEqual(Object.keys(TRANSLATIONS).sort(), EXPECTED, 'UI translations must expose all eight locales');
assert.deepEqual(Object.keys(MASTER_BLUEPRINTS).sort(), EXPECTED, 'master opening/closing templates must expose all eight locales');

const englishKeys = Object.keys(TRANSLATIONS.en).sort();
for (const language of EXPECTED) {
  assert.deepEqual(Object.keys(TRANSLATIONS[language as keyof typeof TRANSLATIONS]).sort(), englishKeys, `UI translation keys for ${language}`);
}

assert.equal(LANGUAGE_META.ar.dir, 'rtl', 'Arabic must use right-to-left direction');
assert.equal(LANGUAGE_META.zh.dir, 'ltr', 'Chinese must use left-to-right direction');
assert.ok(MASTER_BLUEPRINTS.zh.opening('science').includes('science'));
console.log('LIA locale coverage: PASS (8/8 languages, complete UI keys, blueprint coverage, RTL metadata).');
