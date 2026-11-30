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

export type CriterionFlag = 'failOnError' | 'failOnWarning' | 'minConformance';

const byId = (a: { id?: string }, b: { id?: string }) => (a.id ?? '').localeCompare(b.id ?? '', 'sv');

export class CliOutput {
  constructor(private readonly t: TFunction) {}

  error(message: string, ...details: unknown[]) {
    console.log(chalk.red(message), ...details);
  }

  warning(message: string) {
    console.log(chalk.yellow(message));
  }

  success(message: string) {
    console.log(chalk.green(message));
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

  excelReportStatus(report: ExcelReportProcessor) {
    const { t } = this;
    if (report.lockedFilePath) {
      this.warning(
        t('cli.excelReport.fileLocked', {
          lockedFilePath: report.lockedFilePath,
          outputFilePath: report.outputFilePath,
        }),
      );
    } else if (report.isBasedOnExistingFile) {
      this.success(t('cli.excelReport.updating', { filePath: report.outputFilePath }));
    } else {
      this.success(t('cli.excelReport.writing', { filePath: report.outputFilePath }));
    }
    if (report.isBasedOnExistingFile) {
      const { templateProfileVersion, fileProfileVersion } = report;
      if (!fileProfileVersion) {
        this.warning(
          t('cli.excelReport.unknownFileProfileVersion', {
            templateVersion: templateProfileVersion ?? t('cli.excelReport.unknownVersion'),
          }),
        );
      } else if (templateProfileVersion && fileProfileVersion !== templateProfileVersion) {
        this.warning(
          t('cli.excelReport.profileVersionMismatch', {
            fileVersion: fileProfileVersion,
            templateVersion: templateProfileVersion,
          }),
        );
      }
      if (report.missingRules.length > 0) {
        this.warning(t('cli.excelReport.missingRules', { rules: report.missingRules.join(', ') }));
      }
    }
    if (report.keptInProgressRules.length > 0) {
      this.warning(t('cli.excelReport.keptInProgress', { rules: report.keptInProgressRules.join(', ') }));
    }
    if (report.resolvedInProgressRules.length > 0) {
      this.success(t('cli.excelReport.resolvedInProgress', { rules: report.resolvedInProgressRules.join(', ') }));
    }
  }

  /** Lists the rules per outcome. Approved and not applicable rules are only listed in verbose mode. */
  ruleTables(info: DiagnosticRuleinfoSet, verbose: boolean) {
    const { t } = this;
    if (verbose) {
      this.ruleTable(
        t('cli.ruleExecution.approvedTitle'),
        chalk.bgGreen(t('common.ruleStatus.ok')),
        info.executedUniqueRules,
      );
    }
    this.ruleTable(
      t('cli.ruleExecution.rejectedTitle'),
      chalk.bgRed(t('common.ruleStatus.notOk')),
      info.executedUniqueRulesWithError,
    );
    if (verbose) {
      this.ruleTable(
        t('cli.ruleExecution.notApplicableTitle'),
        chalk.bgGrey(t('common.ruleStatus.notApplicable')),
        info.notApplicableRules,
        '/',
      );
    }
  }

  private ruleTable(title: string, status: string, rules: DiagnosticRuleInfo[] | undefined, separator = ' / ') {
    if (!rules || rules.length === 0) return;
    const { t } = this;
    console.log(chalk.green(title + '\r'));
    console.log(
      chalk.whiteBright(t('cli.ruleExecution.headers.status')) +
        '\t' +
        chalk.whiteBright(t('cli.ruleExecution.headers.area')) +
        ' / ' +
        chalk.whiteBright(t('cli.ruleExecution.headers.identifier')),
    );
    [...rules].sort(byId).forEach((rule) => console.log(`${status}\t${rule.area}${separator}${rule.id}`));
  }

  ruleResults(results: RapLPCustomSpectralDiagnostic[]) {
    console.log(chalk.whiteBright(`\n\n${this.t('cli.ruleExecution.resultTitle')}`));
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

  /** Prints the rule counts, the conformance and the active criteria. */
  summary(outcome: RuleOutcome, notApplicable: number, criteria: CriterionFlag[], minConformance?: number) {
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
      lines.push(`${t('cli.criteria.requirementsLabel')}:`);
      criteria.forEach((flag) =>
        lines.push(`  - ${t(`cli.criteria.requirement.${flag}`, { threshold: minConformance })}`),
      );
    }
    if (lines.length > 0) {
      console.log(`\n${lines.join('\n')}`);
    }
  }

  /** Prints whether each active criterion is met (green) or not (red). */
  criteriaOutcome(
    criteria: CriterionFlag[],
    unmetCriteria: UnmetCriterion[],
    outcome: RuleOutcome,
    minConformance?: number,
  ) {
    if (criteria.length === 0) return;
    const { t } = this;
    console.log('');
    criteria.forEach((flag) => {
      const unmet = unmetCriteria.find((criterion) => criterion.flag === flag);
      if (!unmet) {
        this.success(
          t(`cli.criteria.${flag}Met`, { conformance: calculateConformance(outcome), threshold: minConformance }),
        );
      } else if (unmet.flag === 'minConformance') {
        this.error(
          t('cli.criteria.minConformanceNotMet', { conformance: unmet.conformance, threshold: unmet.threshold }),
        );
      } else {
        this.error(t(`cli.criteria.${unmet.flag}NotMet`, { rules: unmet.ruleIds.join(', ') }));
      }
    });
  }

  verboseHint() {
    console.log(chalk.gray(`\n${this.t('cli.ruleExecution.verboseHint')}`));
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
