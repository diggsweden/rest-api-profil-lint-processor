// SPDX-FileCopyrightText: 2025 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import * as fs from 'node:fs';
import path from 'node:path';
import Parsers from '@stoplight/spectral-parsers';
import type { IParser } from '@stoplight/spectral-parsers';
import { Document as SpectralDocument } from '@stoplight/spectral-core';
import type { TFunction } from 'i18next';
import { importAndCreateRuleInstances } from './util/ruleUtil.js';
import { RapLPCustomSpectral } from './util/RapLPCustomSpectral.js';
import { DiagnosticReport, RapLPDiagnostic } from './util/RapLPDiagnostic.js';
import { AggregateError } from './util/RapLPCustomErrorInfo.js';
import { ExcelReportProcessor } from './report/excelReportProcessor.js';
import { parseApiSpecInput, detectSpecFormatPreference, ParseResult } from './util/validateUtil.js';
import { SpecParseError } from './util/RapLPSpecParseError.js';
import { RuleExecutionContext } from './util/RuleExecutionContext.js';
import { parseRuleCategories, resolveRuleCategories, RuleModuleName } from './rulesets/util/ruleModules.js';
import { resolveLocale, translator } from './i18n.js';
import { ExitCode } from './util/exitCodes.js';
import { findUnmetCriteria, RuleOutcome } from './util/exitCriteria.js';
import { CliOutput, CriterionFlag } from './util/cliOutput.js';
import { RapLPCustomSpectralDiagnostic } from './util/RapLPCustomSpectralDiagnostic.js';
import { buildSarifLog } from './report/sarifReportProcessor.js';
import { Issue } from './util/Issue.js';
import { junitReportProcessor } from './report/junitReportProcessor.js';

declare var AggregateError: {
  prototype: AggregateError;
  new (errors: any[], message?: string): AggregateError;
};

const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

export type CliArgs = {
  file?: string;
  categories?: string;
  logError?: string;
  append: boolean;
  logDiagnostic?: string;
  dex?: string;
  sarif?: string;
  junit?: string;
  strict?: boolean;
  allowExternalRefs?: boolean;
  lang?: string;
  failOnError?: boolean;
  failOnWarning?: boolean;
  minConformance?: number;
  verbose?: boolean;
};

type PreparedRun = {
  document: SpectralDocument;
  rules: Awaited<ReturnType<typeof importAndCreateRuleInstances>>;
};

const ERROR_LOG_FILE = 'rap-lp-error.log';

export async function execCLI<T extends CliArgs>(argv: T) {
  const locale = resolveLocale(argv.lang ?? process.env.RAP_LP_LANG);
  const t = translator(locale);
  const output = new CliOutput(t);
  try {
    const categories = resolveRuleCategories(parseRuleCategories(argv.categories));
    const context = new RuleExecutionContext(locale);

    const parseResult = await parseSpecification(argv, context, output, t);
    if (!parseResult) return;

    let prepared: PreparedRun;
    try {
      prepared = await prepareRun(argv.file ?? '', categories, context, parseResult);
    } catch (initializingError: any) {
      logErrorToFile(initializingError);
      output.error(t('cli.ruleModuleLoadingError'));
      process.exitCode = ExitCode.InternalError;
      return;
    }

    try {
      await runAndReport(argv, context, prepared, output, t);
    } catch (spectralError: any) {
      logErrorToFile(spectralError);
      output.error(t('cli.ruleClassExecutionError'));
      process.exitCode = ExitCode.InternalError;
    }
  } catch (error: any) {
    logErrorToFile(error);
    output.error(`${t('cli.unexpectedError')} ${t('cli.inspectLog')}`, error.message);
    process.exitCode = ExitCode.InternalError;
  }
}

/**
 * Parses and validates the API specification.
 * @returns The parse result, or undefined when the specification could not be used and the exit code is set.
 */
async function parseSpecification(
  argv: CliArgs,
  context: RuleExecutionContext,
  output: CliOutput,
  t: TFunction,
): Promise<ParseResult | undefined> {
  const filePath = argv.file ?? '';
  try {
    const parseResult = await parseApiSpecInput(
      { filePath },
      {
        strict: argv.strict ?? false,
        preferJsonError: detectSpecFormatPreference(filePath, undefined, 'auto'),
        // External refs are opt-in and only supported in CLI mode.
        allowExternalRefs: argv.allowExternalRefs ?? false,
      },
      context,
    );
    if (parseResult.strictIssues && parseResult.strictIssues.length > 0) {
      const { strictIssues } = parseResult;
      output.strictIssues(strictIssues);
      process.exitCode = ExitCode.SpecValidationFailed;
      if (argv.sarif) {
        const sarifReport = await writeSarifReport(argv.sarif, filePath, [], output, t, parseResult.strictIssues);
        output.fileList({ sarifReport });
      }
      
      if (argv.junit) {
        const junitReport = await writeJunitReport(argv.junit, filePath, [], context, output, t, strictIssues);
        output.fileList({ junitReport });
      }

      return undefined;
    }
    return parseResult;
  } catch (err: any) {
    if (!(err instanceof SpecParseError)) {
      logErrorToFile(err);
      output.error(t('cli.parseOrReadError'));
      process.exitCode = ExitCode.InternalError;
      return undefined;
    }
    if (argv.logError) {
      await writeParseErrorLog(argv.logError, argv.append, err, output, t);
    } else {
      output.parseError(err);
    }
    process.exitCode ??= ExitCode.SpecValidationFailed; // a failed log write takes precedence
    return undefined;
  }
}

/** Loads the rule modules and creates the Spectral document to run them against. */
async function prepareRun(
  filePath: string,
  categories: RuleModuleName[],
  context: RuleExecutionContext,
  parseResult: ParseResult,
): Promise<PreparedRun> {
  const rules = await importAndCreateRuleInstances(context, categories);
  const parser = (parseResult.format === 'json' ? Parsers.Json : Parsers.Yaml) as unknown as IParser<any>;
  const document = new SpectralDocument(parseResult.raw, parser, filePath);
  return { document, rules };
}

/** Runs the rules, writes the requested reports and prints the result. */
async function runAndReport(
  argv: CliArgs,
  context: RuleExecutionContext,
  { document, rules }: PreparedRun,
  output: CliOutput,
  t: TFunction,
) {
  const spectral = new RapLPCustomSpectral(context);
  spectral.setCategorys(rules.instanceCategoryMap);
  spectral.setRuleset(rules.rules);
  const result = await spectral.run(document);
  const diagnostic = new RapLPDiagnostic(context);
  diagnostic.processRuleExecutionInformation(result, rules.rules, rules.instanceCategoryMap);
  const diagnosticReports = diagnostic.processDiagnosticInformation();
  const { diagnosticInformation: info } = diagnostic;

  const printedTables = output.ruleTables(info, argv.verbose ?? false);
  if (argv.verbose) {
    output.ruleResults(result);
  } else {
    output.verboseHint(printedTables);
  }

  const excelReport = argv.dex != null ? writeExcelReport(argv.dex, diagnostic, output, t) : undefined;
  const sarifReport =
    argv.sarif != null ? await writeSarifReport(argv.sarif, argv.file ?? '', result, output, t) : undefined;

  const timestamp = formatTimestamp(new Date());
  if (argv.logDiagnostic) {
    await writeLogFile(argv.logDiagnostic, timestamp, diagnosticReports, false);
  }
  if (argv.logError) {
    await writeLogFile(argv.logError, timestamp, result, argv.append);
  }

  const junitReport =
    argv.junit != null
      ? await writeJunitReport(argv.junit, argv.file ?? '', diagnosticReports, context, output, t)
      : undefined;

  const outcome: RuleOutcome = {
    passed: info.executedUniqueRules?.length ?? 0,
    failed: info.executedUniqueRulesWithError?.length ?? 0,
  };
  const unmetCriteria = findUnmetCriteria(result, outcome, {
    failOnError: argv.failOnError,
    failOnWarning: argv.failOnWarning,
    minConformance: argv.minConformance,
  });
  output.summary({
    outcome,
    notApplicable: info.notApplicableRules?.length ?? 0,
    files: { excelReport, sarifReport, junitReport, logDiagnostic: argv.logDiagnostic, logError: argv.logError },
    criteria: activeCriteria(argv),
    unmetCriteria,
    minConformance: argv.minConformance,
  });
  if (unmetCriteria.length > 0) {
    process.exitCode ??= ExitCode.CriteriaNotMet;
  }
}

function activeCriteria(argv: CliArgs): CriterionFlag[] {
  return (['failOnError', 'failOnWarning', 'minConformance'] as const).filter((flag) =>
    flag === 'minConformance' ? argv.minConformance !== undefined : argv[flag],
  );
}

/** Writes the conformance report. Returns undefined when it could not be written and the exit code is set. */
function writeExcelReport(
  outputFilePath: string,
  diagnostic: RapLPDiagnostic,
  output: CliOutput,
  t: TFunction,
): ExcelReportProcessor | undefined {
  try {
    const report = new ExcelReportProcessor({ outputFilePath });
    report.generateReportDocument(diagnostic);
    return report;
  } catch (excelError: any) {
    logErrorToFile(excelError);
    output.error(t('cli.excelReport.writeFailed', { message: excelError.message }));
    process.exitCode = ExitCode.InternalError;
    return undefined;
  }
}

/** Writes the JUnit report. Returns undefined when it could not be written and the exit code is set. */
async function writeJunitReport(
  outputFilePath: string,
  inputFilePath: string,
  diagnosticReports: DiagnosticReport[],
  context: RuleExecutionContext,
  output: CliOutput,
  t: TFunction,
  strictIssues: Issue[] = [],
): Promise<string | undefined> {
  try {
    const report = new junitReportProcessor({ outputFilePath, inputFilePath, locale: context.locale });
    if (strictIssues.length > 0) {
      await report.generateStrictReport(strictIssues);
    } else {
      await report.generateReportDocument(diagnosticReports);
    }
    return outputFilePath;
  } catch (junitError: any) {
    logErrorToFile(junitError);
    output.error(t('cli.junit.writeFailed', { filePath: outputFilePath, message: junitError.message }));
    process.exitCode = ExitCode.InternalError;
    return undefined;
  }
}

/** Writes the parse error to the error log as JSON, appended to the existing entries when requested. */
async function writeParseErrorLog(
  filePath: string,
  append: boolean,
  err: SpecParseError,
  output: CliOutput,
  t: TFunction,
) {
  const logData = {
    timeStamp: new Date().toISOString(),
    message: t('cli.parseError'),
    error: err.toJSON ? err.toJSON() : { message: String(err) },
  };
  try {
    let existingLogs: any[] = [];
    if (append && fs.existsSync(filePath)) {
      try {
        const parsed = JSON.parse(await fs.promises.readFile(filePath, 'utf8'));
        existingLogs = Array.isArray(parsed) ? parsed : [parsed];
      } catch {
        existingLogs = [];
      }
    }
    existingLogs.push(logData);
    await fs.promises.writeFile(filePath, JSON.stringify(existingLogs, null, 2), 'utf8');
    output.info(t('cli.parserErrorLogged', { path: filePath }));
  } catch (fileErr: any) {
    output.error(t('cli.parserLogWriteFailed'), fileErr.message);
    process.exitCode = ExitCode.InternalError;
  }
}

/** Writes the content as JSON preceded by a timestamp line. */
async function writeLogFile(filePath: string, timestamp: string, content: unknown, append: boolean) {
  const logEntry = `${timestamp}\n${JSON.stringify(content, null, 2)}\n`;
  if (append) {
    await fs.promises.appendFile(filePath, logEntry, 'utf8');
  } else {
    await fs.promises.writeFile(filePath, logEntry, 'utf8');
  }
}

/** Formats the date as YYYY-MM-DD HH:mm:ss in local time. */
function formatTimestamp(date: Date): string {
  const pad = (num: number) => String(num).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

function logErrorToFile(error: any) {
  const timestamp = new Date().toISOString();
  fs.appendFileSync(ERROR_LOG_FILE, `${timestamp} - ${error.stack}\n`);
  if (error.errors) {
    fs.appendFileSync(ERROR_LOG_FILE, `${timestamp} - ${JSON.stringify(error.errors, null, 2)}\n`);
  }
  if (error instanceof AggregateError) {
    error.errors.forEach((err: any, index: number) => {
      fs.appendFileSync(ERROR_LOG_FILE, `Cause ${index + 1}: ${err.stack || err}\n`);
    });
  }
}

async function writeSarifReport(
  sarifPath: string,
  specFile: string,
  violations: RapLPCustomSpectralDiagnostic[],
  output: CliOutput,
  t: TFunction,
  strictIssues: Issue[] = [],
): Promise<string | undefined> {
  try {
    const specUri = path.relative(process.cwd(), specFile).split(path.sep).join('/');
    const sarifLog = buildSarifLog(t, specUri, pkg.version, violations, strictIssues);
    await fs.promises.writeFile(sarifPath, JSON.stringify(sarifLog, null, 2), 'utf8');
    return sarifPath;
  } catch (sarifError: any) {
    logErrorToFile(sarifError);
    output.error(t('cli.sarif.writeFailed', { filePath: sarifPath, message: sarifError.message }));
    process.exitCode = ExitCode.InternalError;
    return undefined;
  }
}
