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

/** Checks that at least one response in the API declares a link, as an OpenAPI link or in the response schema. */
export function hasDeclaredLinks(paths: any): boolean {
  if (!paths) return false;

  const operations = Object.values<any>(paths).flatMap((pathItem) => Object.values<any>(pathItem ?? {}));
  const responses = operations.flatMap((operation) => Object.values<any>(operation?.responses ?? {}));
  const links = responses.flatMap((response) => Object.values<any>(response?.links ?? {}));
  const mediaTypes = responses.flatMap((response) => Object.values<any>(response?.content ?? {}));

  const hasLinkToOperation = links.some((link) => link?.operationId || link?.operationRef);
  const hasLinkInPayload = mediaTypes.some((mediaType) => hasLinkInSchema(mediaType?.schema));

  return hasLinkToOperation || hasLinkInPayload;
}

/** Checks if a schema, or a schema nested in it, has '_links' or a link object with 'href' and 'rel' or 'method'. */
function hasLinkInSchema(schema: any): boolean {
  if (!schema) return false;

  const properties = schema.properties ?? {};
  const isLinkObject = properties.href && (properties.rel || properties.method);

  if (properties._links || isLinkObject) return true;

  const nestedSchemas = [
    Object.values<any>(properties),
    schema.items,
    schema.allOf,
    schema.anyOf,
    schema.oneOf,
  ].flat();

  return nestedSchemas.some((nestedSchema) => hasLinkInSchema(nestedSchema));
}
