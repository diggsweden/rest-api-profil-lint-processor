// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { translator } from '../../src/i18n.js';
import { CliOutput } from '../../src/util/cliOutput.js';
import type { ExcelReportProcessor } from '../../src/util/excelReportProcessor.js';
import type { DiagnosticRuleinfoSet } from '../../src/util/RapLPDiagnostic.js';
import type { UnmetCriterion } from '../../src/util/exitCriteria.js';

jest.mock('chalk', () => {
  const plain: any = new Proxy((text: unknown) => String(text), { get: () => plain });
  return { __esModule: true, default: plain };
});

let lines: string[];

beforeEach(() => {
  lines = [];
  jest.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
    lines.push(...args.map(String).join(' ').split('\n'));
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

const sv = () => new CliOutput(translator('sv'));

const excelReport = (overrides: Partial<Record<string, unknown>> = {}) =>
  ({
    isBasedOnExistingFile: false,
    outputFilePath: 'r.xlsx',
    lockedFilePath: undefined,
    templateProfileVersion: '1.0',
    fileProfileVersion: '1.0',
    missingRules: [],
    keptInProgressRules: [],
    resolvedInProgressRules: [],
    ...overrides,
  } as unknown as ExcelReportProcessor);

describe('CliOutput.summary', () => {
  const outcome = { passed: 27, failed: 15 };

  it('visar antal per utfall och uppfyllnadsgrad men inga kriterier utan kriterieflaggor', () => {
    sv().summary(outcome, 13, [], []);

    expect(lines).toEqual([
      '',
      '<<<Sammanställning - RAP-LP>>>',
      'OK: 27 | EJ OK: 15 | N/A: 13',
      '',
      'Regeluppfyllnadsgrad: 64% (27 av 42 verkställda regler uppfyllda)',
    ]);
  });

  it('markerar uppfyllda kriterier med ✔ och ej uppfyllda med ✘ i flaggornas ordning', () => {
    const unmet: UnmetCriterion[] = [
      { flag: 'failOnError', ruleIds: ['DOK.03', 'VER.06'] },
      { flag: 'minConformance', conformance: 64, threshold: 90, passed: 27, executed: 42 },
    ];

    sv().summary(outcome, 13, ['failOnError', 'failOnWarning', 'minConformance'], unmet, 90);

    expect(lines.slice(-5)).toEqual([
      '',
      'Kriterier:',
      '  ✘ Alla SKALL-krav uppfyllda (--failOnError): DOK.03, VER.06',
      '  ✔ Alla SKALL- och BÖR-krav uppfyllda (--failOnWarning)',
      '  ✘ Regeluppfyllnadsgrad minst 90% (--minConformance)',
    ]);
  });

  it('utelämnar uppfyllnadsgraden och den tomma raden före kriterierna när inga regler verkställts', () => {
    sv().summary({ passed: 0, failed: 0 }, 3, ['failOnError'], []);

    expect(lines).toEqual([
      '',
      '<<<Sammanställning - RAP-LP>>>',
      'OK: 0 | EJ OK: 0 | N/A: 3',
      '',
      'Kriterier:',
      '  ✔ Alla SKALL-krav uppfyllda (--failOnError)',
    ]);
  });

  it('använder valt språk', () => {
    new CliOutput(translator('en')).summary(outcome, 13, ['failOnError'], []);

    expect(lines).toContain('Criteria:');
    expect(lines).toContain('  ✔ All MUST (SKALL) requirements met (--failOnError)');
  });
});

describe('CliOutput.fileList', () => {
  it('skriver ingenting när inga filer sparats', () => {
    sv().fileList({});

    expect(lines).toEqual([]);
  });

  it('listar avstämningsfil, diagnostik och valideringslogg i den ordningen', () => {
    sv().fileList({ excelReport: excelReport(), logDiagnostic: 'd.log', logError: 'l.log' });

    expect(lines).toEqual([
      '',
      'Sparade filer:',
      '  - Avstämningsfil: r.xlsx',
      '  - Diagnostik: d.log',
      '  - Valideringslogg: l.log',
    ]);
  });

  it('visar att en befintlig avstämningsfil uppdaterats', () => {
    sv().fileList({ excelReport: excelReport({ isBasedOnExistingFile: true }) });

    expect(lines).toContain('  - Avstämningsfil (uppdaterad, kommentarer bevaras): r.xlsx');
  });

  it('visar anmärkningar om avstämningsfilen direkt under den', () => {
    const report = excelReport({
      isBasedOnExistingFile: true,
      outputFilePath: 'r_ts.xlsx',
      lockedFilePath: 'r.xlsx',
      missingRules: ['DOK.99'],
    });

    sv().fileList({ excelReport: report, logDiagnostic: 'd.log' });

    expect(lines).toEqual([
      '',
      'Sparade filer:',
      '  - Avstämningsfil (uppdaterad, kommentarer bevaras): r_ts.xlsx',
      '    Avstämningsfilen r.xlsx är låst (öppen i Excel?), sparade till ny fil i stället',
      '    Följande regler har verkställts av RAP-LP men saknas i avstämningsfilen, deras utfall har inte skrivits: DOK.99',
      '  - Diagnostik: d.log',
    ]);
  });
});

describe('CliOutput.ruleTables', () => {
  const rule = (id: string, area: string) => ({ id, area, requirement: '' });
  const info: DiagnosticRuleinfoSet = {
    executedUniqueRules: [rule('VER.05', 'Versionhantering')],
    executedUniqueRulesWithError: [rule('VER.06', 'Versionhantering'), rule('DOK.03', 'Dokumentation')],
    notApplicableRules: [rule('ARQ.05', 'API Request')],
  };

  it('visar bara ej godkända regler, sorterade på id, utan --verbose', () => {
    sv().ruleTables(info, false);

    expect(lines).toEqual([
      '<<<Verkställda och ej godkända regler - RAP-LP>>>\r',
      'STATUS\tOMRÅDE / IDENTIFIKATIONSNUMMER',
      'EJ OK\tDokumentation / DOK.03',
      'EJ OK\tVersionhantering / VER.06',
    ]);
  });

  it('visar även godkända och ej tillämpade regler med samma format med --verbose', () => {
    sv().ruleTables(info, true);

    expect(lines).toContain('OK\tVersionhantering / VER.05');
    expect(lines).toContain('N/A\tAPI Request / ARQ.05');
    expect(lines.filter((line) => line.startsWith('<<<'))).toEqual([
      '<<<Verkställda och godkända regler - RAP-LP>>>\r',
      '<<<Verkställda och ej godkända regler - RAP-LP>>>\r',
      '<<<Ej tillämpade regler - RAP-LP>>>\r',
    ]);
  });

  it('hoppar över tabeller utan regler', () => {
    sv().ruleTables({ ...info, executedUniqueRulesWithError: [] }, false);

    expect(lines).toEqual([]);
  });
});
