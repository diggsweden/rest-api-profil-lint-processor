// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import { DiagnosticSeverity } from '@stoplight/types';
import testRule from '../util/helperTest.js';
import { translator } from '../../src/i18n.js';

const t = translator('sv');

testRule('Hyp12', [
  {
    name: 'giltigt testfall - regeln är inte applicerbar när _links saknar länkar',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'object',
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - länk i array med obligatorisk href',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'array',
                          items: {
                            type: 'object',
                            required: ['href'],
                            properties: {
                              href: {
                                type: 'string',
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - href är obligatorisk i alla alternativ i anyOf',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'array',
                          items: {
                            anyOf: [
                              {
                                type: 'object',
                                required: ['href'],
                                properties: {
                                  href: {
                                    type: 'string',
                                  },
                                },
                              },
                              {
                                type: 'object',
                                required: ['href'],
                                properties: {
                                  href: {
                                    type: 'string',
                                  },
                                  title: {
                                    type: 'string',
                                  },
                                },
                              },
                            ],
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - namngiven länk där href och required ligger i olika delar av allOf',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'object',
                          properties: {
                            self: {
                              allOf: [
                                {
                                  $ref: '#/components/schemas/Link',
                                },
                                {
                                  required: ['href'],
                                },
                              ],
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      components: {
        schemas: {
          Link: {
            type: 'object',
            properties: {
              href: {
                type: 'string',
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - href är inte deklarerad som obligatorisk (required: [href])',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              href: {
                                type: 'string',
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [
      {
        message: t('rules.hyp12.message'),
        path: [
          'paths',
          '/pets',
          'get',
          'responses',
          '200',
          'content',
          'application/json',
          'schema',
          'properties',
          '_links',
        ],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - href är inte deklarerad i en av flera länkar i ett nästlat objekt',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        owner: {
                          type: 'object',
                          properties: {
                            _links: {
                              type: 'object',
                              properties: {
                                self: {
                                  type: 'object',
                                  required: ['href'],
                                  properties: {
                                    href: {
                                      type: 'string',
                                    },
                                  },
                                },
                                next: {
                                  type: 'object',
                                  required: ['href'],
                                  properties: {
                                    title: {
                                      type: 'string',
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [
      {
        message: t('rules.hyp12.message'),
        path: [
          'paths',
          '/pets',
          'get',
          'responses',
          '200',
          'content',
          'application/json',
          'schema',
          'properties',
          'owner',
          'properties',
          '_links',
        ],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - href saknas i required i ett av alternativen i oneOf',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'array',
                          items: {
                            oneOf: [
                              {
                                type: 'object',
                                required: ['href'],
                                properties: {
                                  href: {
                                    type: 'string',
                                  },
                                },
                              },
                              {
                                type: 'object',
                                properties: {
                                  href: {
                                    type: 'string',
                                  },
                                },
                              },
                            ],
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [
      {
        message: t('rules.hyp12.message'),
        path: [
          'paths',
          '/pets',
          'get',
          'responses',
          '200',
          'content',
          'application/json',
          'schema',
          'properties',
          '_links',
        ],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);
testRule('Hyp15', [
  {
    name: 'giltigt testfall - regeln är inte applicerbar när _links saknar länkar',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'object',
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - länk med obligatorisk rel',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'array',
                          items: {
                            type: 'object',
                            required: ['rel'],
                            properties: {
                              rel: {
                                type: 'string',
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - rel saknas i länken',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'array',
                          items: {
                            type: 'object',
                            required: ['href', 'rel'],
                            properties: {
                              href: {
                                type: 'string',
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [
      {
        message: t('rules.hyp15.message'),
        path: [
          'paths',
          '/pets',
          'get',
          'responses',
          '200',
          'content',
          'application/json',
          'schema',
          'properties',
          '_links',
        ],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - rel är inte deklarerad som obligatorisk (required: [rel])',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              rel: {
                                type: 'string',
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [
      {
        message: t('rules.hyp15.message'),
        path: [
          'paths',
          '/pets',
          'get',
          'responses',
          '200',
          'content',
          'application/json',
          'schema',
          'properties',
          '_links',
        ],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);
testRule('Hyp17', [
  {
    name: 'giltigt testfall - regeln är inte applicerbar när _links saknar länkar',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'object',
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - länk med obligatorisk method',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'array',
                          items: {
                            type: 'object',
                            required: ['method'],
                            properties: {
                              method: {
                                type: 'string',
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - method saknas i länken',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'array',
                          items: {
                            type: 'object',
                            required: ['href', 'method'],
                            properties: {
                              href: {
                                type: 'string',
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [
      {
        message: t('rules.hyp17.message'),
        path: [
          'paths',
          '/pets',
          'get',
          'responses',
          '200',
          'content',
          'application/json',
          'schema',
          'properties',
          '_links',
        ],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - method är inte deklarerad som obligatorisk (required: [method])',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      paths: {
        '/pets': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        _links: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              method: {
                                type: 'string',
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    errors: [
      {
        message: t('rules.hyp17.message'),
        path: [
          'paths',
          '/pets',
          'get',
          'responses',
          '200',
          'content',
          'application/json',
          'schema',
          'properties',
          '_links',
        ],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);
