// SPDX-FileCopyrightText: 2025 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

/** Makes names comparable regardless of case and naming convention, e.g. 'stack_trace' -> 'stacktrace'. */
export function normalizePropertyName(name: string): string {
    return name.toLowerCase().replace(/[\s_-]/g, '');
  }

/**
 * Checks that a property is declared in one of these places (can be combined):
 * - object:          schema/properties/sqlQuery
 * - nested object:   schema/properties/debug/properties/sqlQuery
 * - array:           schema/properties/errors/items/properties/sqlQuery
 * - composed schema: schema/allOf/0/properties/sqlQuery (also oneOf and anyOf)
 */
export function isWithinCheckedSchemaParts(path: (string | number)[]): boolean {
  const schemaPath = path.slice(path.indexOf('schema')).join('/');

  return /^schema(\/properties\/[^/]+|\/items|\/(allOf|oneOf|anyOf)\/\d+)+$/.test(schemaPath);
}
