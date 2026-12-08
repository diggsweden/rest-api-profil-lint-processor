// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { findInvalidCategories, findOptionWithoutValue, VALUE_REQUIRED_OPTIONS } from '../../src/util/cliArgs.js';

describe('findOptionWithoutValue', () => {
  it('hittar en flagga som angetts utan värde', () => {
    expect(findOptionWithoutValue({ file: 'api.yaml', logDiagnostic: '' })).toBe('logDiagnostic');
  });

  it('räknar ett värde med bara blanksteg som saknat', () => {
    expect(findOptionWithoutValue({ file: '  ' })).toBe('file');
  });

  it('räknar en nyckel satt till undefined som saknat värde', () => {
    expect(findOptionWithoutValue({ urlValidationConfigFile: undefined })).toBe('urlValidationConfigFile');
  });

  it('ignorerar flaggor som inte angetts', () => {
    expect(findOptionWithoutValue({ file: 'api.yaml' })).toBeUndefined();
  });

  it('kräver inget värde för --dex', () => {
    expect(findOptionWithoutValue({ file: 'api.yaml', dex: '' })).toBeUndefined();
  });
});

describe('findInvalidCategories', () => {
  it('godtar giltiga kategorier', () => {
    expect(findInvalidCategories('DokRules, SakRules')).toEqual([]);
  });

  it('returnerar okända kategorier', () => {
    expect(findInvalidCategories('DokRules,Nope,dokrules')).toEqual(['Nope', 'dokrules']);
  });

  it('räknar en tom post som ogiltig', () => {
    expect(findInvalidCategories('DokRules,')).toEqual(['']);
  });
});

describe('optionRequiresValue', () => {
  it.each(['sv', 'en'])('har en text för varje flagga som kräver värde på %s', (lang) => {
    const catalogue = JSON.parse(readFileSync(path.resolve(`locales/${lang}/translation.json`), 'utf8'));

    for (const option of VALUE_REQUIRED_OPTIONS) {
      expect(catalogue.cli.optionRequiresValue[option]).toEqual(expect.any(String));
    }
  });
});
