// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { format } from 'node:util';
import { translator } from '../../src/i18n.js';
import { CliOutput, type SummaryInput } from '../../src/util/cliOutput.js';
import type { ExcelReportProcessor } from '../../src/report/excelReportProcessor.js';
import type { DiagnosticRuleinfoSet } from '../../src/util/RapLPDiagnostic.js';
import type { RapLPCustomSpectralDiagnostic } from '../../src/util/RapLPCustomSpectralDiagnostic.js';
import type { UnmetCriterion } from '../../src/util/exitCriteria.js';

jest.mock('chalk', () => {
  const plain: any = new Proxy((text: unknown) => String(text), { get: () => plain });
  return { __esModule: true, default: plain };
});

let lines: string[];

beforeEach(() => {
  lines = [];
  jest.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
    lines.push(...format(...args).split('\n'));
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
  }) as unknown as ExcelReportProcessor;

describe('CliOutput.error', () => {
  it('skriver meddelandet och detaljerna utan att tolka formatkoder i meddelandet', () => {
    sv().error('Kunde inte läsa %s eller %d', 'ENOENT');

    expect(lines).toEqual(['Kunde inte läsa %s eller %d ENOENT']);
  });
});

describe('CliOutput.summary', () => {
  const base: SummaryInput = {
    outcome: { passed: 27, failed: 15 },
    notApplicable: 13,
    criteria: [],
    unmetCriteria: [],
  };
  const header = [
    '',
    '<<<Sammanställning - RAP-LP>>>',
    'OK: 27 | EJ OK: 15 | N/A: 13',
    '',
    'Regeluppfyllnadsgrad: 64% (27 av 42 verkställda regler uppfyllda)',
  ];

  it('visar antal per utfall och uppfyllnadsgrad men inga filer eller kriterier när sådana saknas', () => {
    sv().summary(base);

    expect(lines).toEqual(header);
  });

  it('markerar uppfyllda kriterier med ✓ och ej uppfyllda med ✗ i flaggornas ordning', () => {
    const unmetCriteria: UnmetCriterion[] = [
      { flag: 'failOnError', ruleIds: ['DOK.03', 'VER.06'] },
      { flag: 'minConformance', conformance: 64, threshold: 90, passed: 27, executed: 42 },
    ];

    sv().summary({
      ...base,
      criteria: ['failOnError', 'failOnWarning', 'minConformance'],
      unmetCriteria,
      minConformance: 90,
    });

    expect(lines).toEqual([
      ...header,
      '',
      'Kriterier:',
      '  ✗ Alla SKALL-krav uppfyllda (--failOnError): DOK.03, VER.06',
      '  ✓ Alla SKALL- och BÖR-krav uppfyllda (--failOnWarning)',
      '  ✗ Regeluppfyllnadsgrad minst 90% (--minConformance)',
    ]);
  });

  it('utelämnar uppfyllnadsgraden när inga regler verkställts', () => {
    sv().summary({ ...base, outcome: { passed: 0, failed: 0 }, notApplicable: 3, criteria: ['failOnError'] });

    expect(lines).toEqual([
      '',
      '<<<Sammanställning - RAP-LP>>>',
      'OK: 0 | EJ OK: 0 | N/A: 3',
      '',
      'Kriterier:',
      '  ✓ Alla SKALL-krav uppfyllda (--failOnError)',
    ]);
  });

  it('använder valt språk', () => {
    new CliOutput(translator('en')).summary({ ...base, criteria: ['failOnError'] });

    expect(lines).toContain('Criteria:');
    expect(lines).toContain('  ✓ All MUST (SKALL) requirements met (--failOnError)');
  });

  describe('sparade filer', () => {
    it('listar avstämningsfil, diagnostik och valideringslogg mellan uppfyllnadsgraden och kriterierna', () => {
      sv().summary({
        ...base,
        files: { excelReport: excelReport(), logDiagnostic: 'd.log', logError: 'l.log' },
        criteria: ['failOnError'],
      });

      expect(lines).toEqual([
        ...header,
        '',
        'Sparade filer:',
        '  - Avstämningsfil: r.xlsx',
        '  - Diagnostik: d.log',
        '  - Valideringslogg: l.log',
        '',
        'Kriterier:',
        '  ✓ Alla SKALL-krav uppfyllda (--failOnError)',
      ]);
    });

    it('visar att en befintlig avstämningsfil uppdaterats', () => {
      sv().summary({ ...base, files: { excelReport: excelReport({ isBasedOnExistingFile: true }) } });

      expect(lines).toContain('  - Avstämningsfil (uppdaterad, kommentarer bevaras): r.xlsx');
    });

    it('lists the SARIF report among saved files', () => {
      sv().summary({ ...base, files: { sarifReport: 'raplp.sarif' } });
        
      expect(lines.slice(header.length)).toEqual(['', 'Sparade filer:', '  - SARIF-rapport skriven till raplp.sarif']);
    });

    it('visar anmärkningar om avstämningsfilen direkt under den', () => {
      const report = excelReport({
        isBasedOnExistingFile: true,
        outputFilePath: 'r_ts.xlsx',
        lockedFilePath: 'r.xlsx',
        missingRules: ['DOK.99'],
      });

      sv().summary({ ...base, files: { excelReport: report, logDiagnostic: 'd.log' } });

      expect(lines.slice(header.length)).toEqual([
        '',
        'Sparade filer:',
        '  - Avstämningsfil (uppdaterad, kommentarer bevaras): r_ts.xlsx',
        '    Avstämningsfilen r.xlsx är låst (öppen i Excel?), sparade till ny fil i stället',
        '    Följande regler har verkställts av RAP-LP men saknas i avstämningsfilen, deras utfall har inte skrivits: DOK.99',
        '  - Diagnostik: d.log',
      ]);
    });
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
    const printed = sv().ruleTables(info, false);

    expect(printed).toBe(true);
    expect(lines).toEqual([
      '<<<Verkställda och ej godkända regler - RAP-LP>>>\r',
      'STATUS\tOMRÅDE / IDENTIFIKATIONSNUMMER',
      'EJ OK\tDokumentation / DOK.03',
      'EJ OK\tVersionhantering / VER.06',
    ]);
  });

  it('visar även godkända och ej tillämpade regler, åtskilda av en tom rad, med --verbose', () => {
    sv().ruleTables(info, true);

    expect(lines).toEqual([
      '<<<Verkställda och godkända regler - RAP-LP>>>\r',
      'STATUS\tOMRÅDE / IDENTIFIKATIONSNUMMER',
      'OK\tVersionhantering / VER.05',
      '',
      '<<<Verkställda och ej godkända regler - RAP-LP>>>\r',
      'STATUS\tOMRÅDE / IDENTIFIKATIONSNUMMER',
      'EJ OK\tDokumentation / DOK.03',
      'EJ OK\tVersionhantering / VER.06',
      '',
      '<<<Ej tillämpade regler - RAP-LP>>>\r',
      'STATUS\tOMRÅDE / IDENTIFIKATIONSNUMMER',
      'N/A\tAPI Request / ARQ.05',
    ]);
  });

  it('hoppar över tabeller utan regler utan att lämna tomma rader', () => {
    sv().ruleTables({ ...info, executedUniqueRulesWithError: [] }, true);

    expect(lines.filter((line) => line.startsWith('<<<'))).toHaveLength(2);
    expect(lines.filter((line) => line === '')).toHaveLength(1);
  });

  it('skriver ingenting och svarar false när det inte finns något att visa', () => {
    const printed = sv().ruleTables({ ...info, executedUniqueRulesWithError: [] }, false);

    expect(printed).toBe(false);
    expect(lines).toEqual([]);
  });
});

describe('CliOutput.verboseHint', () => {
  it('skiljs från tidigare utskrift med en tom rad', () => {
    sv().verboseHint(true);

    expect(lines).toEqual(['', 'Kör med --verbose för att se alla regler och detaljerat regelutfall.']);
  });

  it('inleds inte med en tom rad när inget skrivits ut före', () => {
    sv().verboseHint(false);

    expect(lines).toEqual(['Kör med --verbose för att se alla regler och detaljerat regelutfall.']);
  });
});

describe('CliOutput.ruleResults', () => {
  it('visar regelutfallet sorterat på id under en rubrik', () => {
    const results = [
      { id: 'VER.06', severity: 'ERROR' },
      { id: 'DOK.03', severity: 'WARNING' },
    ] as RapLPCustomSpectralDiagnostic[];

    sv().ruleResults(results);

    expect(lines.slice(0, 2)).toEqual(['', '<<Regelutfall RAP-LP>>']);
    expect(lines.filter((line) => line.startsWith('id:'))).toEqual(['id: DOK.03 ', 'id: VER.06 ']);
  });

  it('skriver ingenting när det inte finns något regelutfall', () => {
    sv().ruleResults([]);

    expect(lines).toEqual([]);
  });
});
