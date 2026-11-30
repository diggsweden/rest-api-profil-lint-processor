// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import chalk from 'chalk';
import type { TFunction } from 'i18next';
import { Issue } from './Issue.js';
import { RapLPCustomSpectralDiagnostic } from './RapLPCustomSpectralDiagnostic.js';
import { DiagnosticRuleInfo, DiagnosticRuleinfoSet } from './RapLPDiagnostic.js';
import { ExcelReportProcessor } from './excelReportProcessor.js';
import { SpecParseError } from './RapLPSpecParseError.js';
import { calculateConformance, RuleOutcome, UnmetCriterion } from './exitCriteria.js';

export type WrittenFiles = {
  excelReport?: ExcelReportProcessor;
  logDiagnostic?: string;
  logError?: string;
};

export type CriterionFlag = 'failOnError' | 'failOnWarning' | 'minConformance';

const byId = (a: { id?: string }, b: { id?: string }) => (a.id ?? '').localeCompare(b.id ?? '', 'sv');

export class CliOutput {
  constructor(private readonly t: TFunction) {}

  error(message: string, ...details: unknown[]) {
    console.log('%s', chalk.red(message), ...details);
  }

  warning(message: string) {
    console.log(chalk.yellow(message));
  }

  info(message: string) {
    console.log(chalk.cyan(message));
  }

  strictIssues(issues: Issue[]) {
    const { t } = this;
    console.log(t('cli.strictValidationIssues'));
    issues.forEach((issue) =>
      this.warning(
        `- ${issue.type} ${t('cli.atLabel')} ${issue.path} : ${issue.message} ${
          issue.line ? `(${t('cli.lineLabel').toLowerCase()} ${issue.line})` : ''
        }`,
      ),
    );
  }

  parseError(err: SpecParseError) {
    const { t } = this;
    this.error(t('cli.parserErrorHeader'));
    this.error(`${t('cli.errorLabel')}: ${err.message}`);
    if (err.line || err.column) {
      this.warning(`${t('cli.lineLabel')}: ${err.line ?? '-'}, ${t('cli.columnLabel')}: ${err.column ?? '-'}`);
    }
    if (err.snippet && !err.message.includes(err.snippet)) {
      console.log(chalk.gray('--- snippet ---'));
      console.log(chalk.gray(err.snippet));
      console.log(chalk.gray('---------------'));
    }
  }

  /** Lists the written files. */
  fileList({ excelReport, logDiagnostic, logError }: WrittenFiles) {
    if (!excelReport && !logDiagnostic && !logError) return;
    const { t } = this;
    const entry = (message: string) => console.log(chalk.cyan(`  - ${message}`));

    console.log(`\n${t('cli.files.label')}:`);
    if (excelReport) {
      const key = excelReport.isBasedOnExistingFile ? 'updating' : 'writing';
      entry(t(`cli.excelReport.${key}`, { filePath: excelReport.outputFilePath }));
      this.excelReportNotes(excelReport);
    }
    if (logDiagnostic) entry(t('cli.diagnosticOutput', { filePath: logDiagnostic }));
    if (logError) entry(t('cli.validationOutput', { filePath: logError }));
  }

  private excelReportNotes(report: ExcelReportProcessor) {
    const { t } = this;
    const warning = (message: string) => this.warning(`    ${message}`);
    if (report.lockedFilePath) {
      warning(t('cli.excelReport.fileLocked', { lockedFilePath: report.lockedFilePath }));
    }
    if (report.isBasedOnExistingFile) {
      const { templateProfileVersion, fileProfileVersion } = report;
      if (!fileProfileVersion) {
        warning(
          t('cli.excelReport.unknownFileProfileVersion', {
            templateVersion: templateProfileVersion ?? t('cli.excelReport.unknownVersion'),
          }),
        );
      } else if (templateProfileVersion && fileProfileVersion !== templateProfileVersion) {
        warning(
          t('cli.excelReport.profileVersionMismatch', {
            fileVersion: fileProfileVersion,
            templateVersion: templateProfileVersion,
          }),
        );
      }
      if (report.missingRules.length > 0) {
        warning(t('cli.excelReport.missingRules', { rules: report.missingRules.join(', ') }));
      }
    }
    if (report.keptInProgressRules.length > 0) {
      warning(t('cli.excelReport.keptInProgress', { rules: report.keptInProgressRules.join(', ') }));
    }
    if (report.resolvedInProgressRules.length > 0) {
      this.info(`    ${t('cli.excelReport.resolvedInProgress', { rules: report.resolvedInProgressRules.join(', ') })}`);
    }
  }

  /** Lists the rules per outcome. Approved and not applicable rules are only listed in verbose mode. */
  ruleTables(info: DiagnosticRuleinfoSet, verbose: boolean): boolean {
    const { t } = this;
    const tables: [title: string, status: string, rules: DiagnosticRuleInfo[] | undefined][] = [
      [
        t('cli.ruleExecution.rejectedTitle'),
        chalk.bgRed(t('common.ruleStatus.notOk')),
        info.executedUniqueRulesWithError,
      ],
    ];
    if (verbose) {
      tables.unshift([
        t('cli.ruleExecution.approvedTitle'),
        chalk.bgGreen(t('common.ruleStatus.ok')),
        info.executedUniqueRules,
      ]);
      tables.push([
        t('cli.ruleExecution.notApplicableTitle'),
        chalk.bgGrey(t('common.ruleStatus.notApplicable')),
        info.notApplicableRules,
      ]);
    }
    const nonEmpty = tables.filter(([, , rules]) => rules && rules.length > 0);
    nonEmpty.forEach(([title, status, rules], index) => {
      if (index > 0) console.log('');
      this.ruleTable(title, status, rules ?? []);
    });
    return nonEmpty.length > 0;
  }

  private ruleTable(title: string, status: string, rules: DiagnosticRuleInfo[]) {
    const { t } = this;
    console.log(chalk.green(title + '\r'));
    console.log(
      chalk.whiteBright(t('cli.ruleExecution.headers.status')) +
        '\t' +
        chalk.whiteBright(t('cli.ruleExecution.headers.area')) +
        ' / ' +
        chalk.whiteBright(t('cli.ruleExecution.headers.identifier')),
    );
    [...rules].sort(byId).forEach((rule) => console.log(`${status}\t${rule.area} / ${rule.id}`));
  }

  ruleResults(results: RapLPCustomSpectralDiagnostic[]) {
    if (results.length === 0) return;
    console.log(chalk.whiteBright(`\n${this.t('cli.ruleExecution.resultTitle')}`));
    [...results].sort(byId).forEach((result) => console.log(this.formatRuleResult(result)));
  }

  private formatRuleResult(result: RapLPCustomSpectralDiagnostic) {
    const label = (key: string) => this.t(`cli.ruleExecution.details.${key}`);
    return (
      `\n${label('severity')}: ${colorizeSeverity(result.severity)} ` +
      `\n${label('id')}: ${result.id} ` +
      `\n${label('requirement')}: ${result.requirement} ` +
      `\n${label('area')}: ${result.area} ` +
      `\n${label('path')}:[${result.path}] ` +
      `\n${label('range')}:${JSON.stringify(result.range, null, 2)}` +
      `\n${label('designRule')}: ${result.helpUrl} `
    );
  }

  /** Prints the rule counts, the conformance and whether each active criterion is met in green, or not in red. */
  summary(
    outcome: RuleOutcome,
    notApplicable: number,
    criteria: CriterionFlag[],
    unmetCriteria: UnmetCriterion[],
    minConformance?: number,
  ) {
    const { t } = this;
    console.log(chalk.whiteBright(`\n${t('cli.ruleExecution.summaryTitle')}`));
    console.log(
      [
        chalk.green(`${t('common.ruleStatus.ok')}: ${outcome.passed}`),
        chalk.red(`${t('common.ruleStatus.notOk')}: ${outcome.failed}`),
        chalk.gray(`${t('common.ruleStatus.notApplicable')}: ${notApplicable}`),
      ].join(' | '),
    );

    const executed = outcome.passed + outcome.failed;
    const lines: string[] = [];
    if (executed > 0) {
      lines.push(
        t('cli.ruleExecution.summaryConformance', {
          conformance: calculateConformance(outcome),
          passed: outcome.passed,
          executed,
        }),
      );
    }
    if (criteria.length > 0) {
      if (lines.length > 0) lines.push('');
      lines.push(`${t('cli.criteria.requirementsLabel')}:`);
      criteria.forEach((flag) => {
        const requirement = t(`cli.criteria.requirement.${flag}`, { threshold: minConformance });
        const unmet = unmetCriteria.find((criterion) => criterion.flag === flag);
        if (!unmet) {
          lines.push(chalk.green(`  ✔ ${requirement}`));
        } else if (unmet.flag === 'minConformance') {
          lines.push(chalk.red(`  ✘ ${requirement}`));
        } else {
          lines.push(chalk.red(`  ✘ ${requirement}: ${unmet.ruleIds.join(', ')}`));
        }
      });
    }
    if (lines.length > 0) {
      console.log(`\n${lines.join('\n')}`);
    }
  }

  /** Prints the --verbose hint, separated by a blank line when it follows other output. */
  verboseHint(afterOutput: boolean) {
    console.log(chalk.gray(`${afterOutput ? '\n' : ''}${this.t('cli.ruleExecution.verboseHint')}`));
  }
}

function colorizeSeverity(severity?: string): string {
  switch (severity) {
    case 'ERROR':
      return chalk.red('Error');
    case 'WARNING':
      return chalk.yellow('Warning');
    case 'HINT':
      return chalk.greenBright('Hint');
    default:
      return chalk.white('Info');
  }
}
