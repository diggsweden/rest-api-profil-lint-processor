// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2
import { isObject } from '../../util/typeUtil.js';

const HTTP_METHODS = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'];
const ALLOW_ORIGIN_HEADER = 'access-control-allow-origin';

interface AllowOriginHeader {
  path: string[];
  header: any;
  operation: any;
}

export function findAllowOriginHeaders(apiPaths: any): AllowOriginHeader[] {
  const found: AllowOriginHeader[] = [];

  for (const [pathName, pathItem] of objectEntries(apiPaths)) {
    for (const method of HTTP_METHODS) {
      const operation = isObject(pathItem) ? (pathItem as any)[method] : undefined;

      for (const [status, response] of objectEntries(operation?.responses)) {
        for (const [headerName, header] of objectEntries(response?.headers)) {
          if (headerName.toLowerCase() === ALLOW_ORIGIN_HEADER) {
            found.push({
              path: ['paths', pathName, method, 'responses', status, 'headers', headerName],
              header,
              operation,
            });
          }
        }
      }
    }
  }
  return found;
}

export function allowsWildcardOrigin(header: any): boolean {
  const schema = header?.schema;
  return schema?.const === '*' || (Array.isArray(schema?.enum) && schema.enum.includes('*'));
}

export function hasMandatorySecurity(operation: any, globalSecurity: any): boolean {
  const security = operation?.security ?? globalSecurity;

  return (
    Array.isArray(security) &&
    security.length > 0 &&
    security.every((requirement) => isObject(requirement) && Object.keys(requirement).length > 0)
  );
}

function objectEntries(value: any): [string, any][] {
  return isObject(value) ? Object.entries(value) : [];
}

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
