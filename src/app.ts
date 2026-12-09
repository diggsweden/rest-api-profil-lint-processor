// SPDX-FileCopyrightText: 2025 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

/*************************************************************
 *
 *                        RAP-LP
 *            Rest Api Profil - Lint Processor
 *
 *    Linter for the swedish Rest API profile specification
 *    REST API-profil
 *    https://dev.dataportal.se/rest-api-profil
 *
 **************************************************************/
import * as fs from 'node:fs';
import * as path from 'node:path';
import chalk from 'chalk';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { startServer } from './api-mode.js';
import { execCLI } from './cli-mode.js';
import { getRuleModules } from './util/ruleUtil.js';
import { resolveLocale, translator } from './i18n.js';
import { cliLocale } from './cliLocale.js';
import { ExitCode } from './util/exitCodes.js';
import { isValidSarifPath } from './report/sarifReportProcessor.js';
import { findInvalidCategories, findOptionWithoutValue } from './util/cliArgs.js';
import { RULE_MODULE_NAMES } from './rulesets/util/ruleModules.js';
const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

class InvalidArgumentsError extends Error {}

async function main() {
  const rawArgs = hideBin(process.argv);
  const t = translator(cliLocale(rawArgs));

  const argv = await yargs(rawArgs)
    .version(pkg.version)
    .updateStrings({
      'Options:': t('cli.help.options'),
      'Show help': t('cli.help.showHelp'),
      'Show version number': t('cli.help.showVersion'),
    })
    .option('mode', {
      alias: 'm',
      describe: t('cli.help.mode'),
      choices: ['api'],
    })
    .option('file', {
      alias: 'f',
      describe: t('cli.help.file'),
      type: 'string',
      coerce: (file: string) => (file.trim() === '' ? file : path.resolve(file)), // convert to absolute path
    })
    .option('categories', {
      alias: 'c',
      describe: `${t('cli.help.categories')}\n${t('cli.help.availableCategories')}\r ${getRuleModules().join(',')}`,
      type: 'string',
    })
    .option('logError', {
      alias: 'l',
      describe: t('cli.help.logError'),
      type: 'string',
    })
    .option('append', {
      alias: 'a',
      describe: t('cli.help.append'),
      type: 'boolean',
      default: false,
    })
    .option('logDiagnostic', {
      alias: 'd',
      describe: t('cli.help.logDiagnostic'),
      type: 'string',
    })
    .option('dex', {
      describe: t('cli.help.dex'),
      type: 'string',
    })
    .option('sarif', {
      describe: t('cli.help.sarif'),
      type: 'string',
    })
    .option('junit', {
      type: 'string',
      description: t('cli.help.junit'),
    })
    .option('enableUrlValidation', {
      type: 'boolean',
      describe: t('cli.help.enableUrlValidation'),
    })
    .option('urlValidationConfigFile', {
      type: 'string',
      describe: t('cli.help.urlValidationConfigFile'),
    })
    .option('strict', {
      describe: t('cli.help.strict'),
      type: 'boolean',
      default: false,
    })
    .option('allowExternalRefs', {
      describe: t('cli.help.allowExternalRefs'),
      type: 'boolean',
    })
    .option('lang', {
      describe: t('cli.help.lang'),
      choices: ['sv', 'en'],
      type: 'string',
    })
    .option('failOnError', {
      describe: t('cli.help.failOnError'),
      type: 'boolean',
    })
    .option('failOnWarning', {
      describe: t('cli.help.failOnWarning'),
      type: 'boolean',
    })
    .option('minConformance', {
      describe: t('cli.help.minConformance'),
      type: 'number',
    })
    .option('verbose', {
      describe: t('cli.help.verbose'),
      type: 'boolean',
    })
    .check(function (argv) {
      const optionWithoutValue = findOptionWithoutValue(argv);
      if (optionWithoutValue) {
        throw new Error(t(`cli.optionRequiresValue.${optionWithoutValue}`));
      }

      if (argv.mode !== 'api') {
        if (!argv.file) {
          throw new Error(translator(resolveLocale(argv.lang ?? process.env.RAP_LP_LANG))('cli.missingFile'));
        }
        // yargs sets the key to undefined when the flag is given without a value
        const minConformance = argv.minConformance;
        if (
          Object.prototype.hasOwnProperty.call(argv, 'minConformance') &&
          (minConformance === undefined ||
            !Number.isInteger(minConformance) ||
            minConformance < 1 ||
            minConformance > 100)
        ) {
          throw new Error(t('cli.invalidMinConformance'));
        }

        if (argv.categories !== undefined) {
          const invalidCategories = findInvalidCategories(argv.categories);
          if (invalidCategories.length > 0) {
            throw new Error(
              t('cli.invalidCategories', {
                categories: invalidCategories.map((category) => `"${category}"`).join(', '),
                validCategories: RULE_MODULE_NAMES.join(', '),
              }),
            );
          }
        }

        if (argv.append && argv.logError === undefined) {
          throw new Error(t('cli.appendRequiresLogError'));
        }

        if (argv.sarif !== undefined) {
          if (typeof argv.sarif !== 'string' || !isValidSarifPath(argv.sarif)) {
            throw new Error(t('cli.sarif.invalidArgument'));
          }
          if (argv.allowExternalRefs) {
            throw new Error(t('cli.sarif.externalRefsNotSupported'));
          }
        }

        return true;
      }

      if (argv.mode === 'api') {
        const apiForbiddenArgs = new Set([
          'f',
          'c',
          'dex',
          'failOnError',
          'failOnWarning',
          'minConformance',
          'verbose',
          'sarif',
          'allowExternalRefs',
          'junit',
        ]);
        const hasForbiddenArgs = Object.keys(argv).filter(
          (k) => apiForbiddenArgs.has(k) && Object.prototype.hasOwnProperty.call(argv, k),
        );

        if (hasForbiddenArgs.length > 0) {
          throw new Error(t('cli.apiModeForbiddenArgs'));
        }
      }

      return true;
    })
    .strict()
    .fail((msg, err) => {
      throw new InvalidArgumentsError(msg ?? err?.message);
    }).argv;

  const mode = argv.mode;

  if (mode === 'api') {
    startServer(argv); // Starta API-läget
  } else {
    await execCLI(argv); // Starta CLI-läget
  }
}

// Starta huvudprocessen
main().catch((err) => {
  const t = translator(cliLocale(hideBin(process.argv)));
  if (err instanceof InvalidArgumentsError) {
    console.error(chalk.red(err.message));
    console.error(t('cli.seeHelp'));
    process.exitCode = ExitCode.InvalidArguments;
    return;
  }
  console.error('%s: %o', t('cli.unexpectedError'), err);
  process.exitCode = ExitCode.InternalError;
});
