// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

/** Returns all links declared under _links. */
export function collectLinks(linksSchema: any): any[] {
  const schemas = collectSchemas(linksSchema, ['allOf', 'oneOf', 'anyOf']);

  // Links are declared either as array items (_links.items)
  // or as named relations (HAL), e.g. _links.properties.self
  const arrayLinks = schemas.flatMap((schema) => schema?.items ?? []);
  const namedLinks = schemas.flatMap((schema) => Object.values<any>(schema?.properties ?? {}));
  return [...arrayLinks, ...namedLinks];
}

/** Checks that a link has a required property. If the link has alternatives (oneOf/anyOf), each of them is checked. */
export function hasRequiredProperty(link: any, propertyName: string): boolean {
  const alwaysApply = ['allOf', 'items'];
  const commonSchemas = collectSchemas(link, alwaysApply);
  const alternatives = commonSchemas.flatMap((schema) => schema?.oneOf ?? schema?.anyOf ?? []);

  if (alternatives.length === 0) {
    return declaresAndRequires(commonSchemas, propertyName);
  }
  // Each alternative is checked together with the commonSchemas that always apply to the link
  for (const alternative of alternatives) {
    const alternativeSchemas = collectSchemas(alternative, alwaysApply);
    const schemas = [...alternativeSchemas, ...commonSchemas];

    if (!declaresAndRequires(schemas, propertyName)) {
      return false;
    }
  }
  return true;
}

/** Checks that the property is declared (properties) and required (required), possibly in different schemas. */
function declaresAndRequires(schemas: any[], propertyName: string): boolean {
  const requiredLists = schemas.map((schema) => schema?.required).filter(Array.isArray);
  const isRequired = requiredLists.some((required) => required.includes(propertyName));
  const isDeclared = schemas.some((schema) => schema?.properties?.[propertyName]);
  return isDeclared && isRequired;
}

/** Returns the schema and all schemas nested in it under the given keywords. */
export function collectSchemas(schema: any, keywords: string[]): any[] {
  const nestedSchemas = keywords.flatMap((keyword) => schema?.[keyword] ?? []);
  return [schema, ...nestedSchemas.flatMap((nestedSchema) => collectSchemas(nestedSchema, keywords))];
}
