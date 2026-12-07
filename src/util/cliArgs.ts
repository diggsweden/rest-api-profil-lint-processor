// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import { RULE_MODULE_NAMES, RuleModuleName } from '../rulesets/util/ruleModules.js';

export const VALUE_REQUIRED_OPTIONS = [
  'file',
  'categories',
  'logError',
  'logDiagnostic',
  'junit',
  'urlValidationConfigFile',
] as const;

export function findOptionWithoutValue(argv: Record<string, unknown>): string | undefined {
  return VALUE_REQUIRED_OPTIONS.find((option) => {
    if (!Object.prototype.hasOwnProperty.call(argv, option)) return false;
    const value = argv[option];
    return value === undefined || (typeof value === 'string' && value.trim() === '');
  });
}

export function findInvalidCategories(input: string): string[] {
  return input
    .split(',')
    .map((category) => category.trim())
    .filter((category) => !RULE_MODULE_NAMES.includes(category as RuleModuleName));
}
