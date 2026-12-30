// SPDX-FileCopyrightText: 2025 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import { DiagnosticSeverity } from '@stoplight/types';
import testRule from '../util/helperTest.js';

testRule('Sak01', [
  {
    name: 'giltigt testfall - två servrar finns med korrekta url:er',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [
        {
          url: 'https://server-1.se',
        },
        {
          url: 'https://server-2.se',
        },
      ],
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - en server finns innehållandes tillåtna variabler i url:en',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [
        {
          url: 'https://{environment}.digg.se/api/{version}',
        },
      ],
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - properties angivet som array hanteras utan fel',
    document: {
      openapi: '3.0.1',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            responses: {
              '500': {
                description: 'Internal error',
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: ['sqlQuery', 'clientSecret'],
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
    name: 'ogiltigt testfall - två servrar finns med en inkorrekt url',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [
        {
          url: 'https://server-1.se',
        },
        {
          url: 'http://server-2.se',
        },
      ],
    },
    errors: [
      {
        message: 'All transport SKALL ske över HTTPS med minst TLS 1.2.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - två servrar finns men en url saknas',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [
        {
          description: 'En server',
        },
        {
          description: 'En till server',
          url: 'http://server-2.se',
        },
      ],
    },
    errors: [
      {
        message: 'All transport SKALL ske över HTTPS med minst TLS 1.2.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);
testRule('Sak09', [
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          basicAuth: {
            type: 'http',
            scheme: 'basic',
          },
        },
      },
    },
    errors: [
      {
        message: 'Basic- eller Digest-autentisering SKALL INTE användas.',
        path: ['components', 'securitySchemes', 'basicAuth', 'scheme'],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          digestAuth: {
            type: 'http',
            scheme: 'digest',
          },
        },
      },
    },
    errors: [
      {
        message: 'Basic- eller Digest-autentisering SKALL INTE användas.',
        path: ['components', 'securitySchemes', 'digestAuth', 'scheme'],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);
testRule('Sak10', [
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          basicAuth: {
            type: 'http',
            scheme: 'basic',
          },
        },
      },
    },
    errors: [
      {
        message: 'Authorization: Bearer header SKALL användas för autentisering/auktorisation.',
        path: ['components', 'securitySchemes', 'basicAuth', 'scheme'],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);

testRule('Sak11', [
  {
    name: 'giltigt testfall - authorizationCode har refreshUrl',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          oAuth2: {
            type: 'oauth2',
            flows: {
              authorizationCode: {
                authorizationUrl: 'https://example.com/authorize',
                tokenUrl: 'https://example.com/token',
                refreshUrl: 'https://example.com/refresh',
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - authorizationCode saknar refreshUrl',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          oAuth2: {
            type: 'oauth2',
            flows: {
              authorizationCode: {
                authorizationUrl: 'https://example.com/authorize',
                tokenUrl: 'https://example.com/token',
              },
            },
          },
        },
      },
    },
    errors: [
      {
        message:
          'En uppdateringstoken SKALL tillhandahållas för att förlänga giltighetstiden för befintliga token utan att behöva tillhandahålla referenserna igen.',
        severity: DiagnosticSeverity.Error,
        path: ['components', 'securitySchemes', 'oAuth2', 'flows'],
      },
    ],
  },
  {
    name: 'ogiltigt testfall - password saknar refreshUrl',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          oAuth2: {
            type: 'oauth2',
            flows: {
              password: {
                tokenUrl: 'https://example.com/token',
              },
            },
          },
        },
      },
    },
    errors: [
      {
        message:
          'En uppdateringstoken SKALL tillhandahållas för att förlänga giltighetstiden för befintliga token utan att behöva tillhandahålla referenserna igen.',
        severity: DiagnosticSeverity.Error,
        path: ['components', 'securitySchemes', 'oAuth2', 'flows'],
      },
    ],
  },
  {
    name: 'ogiltigt testfall - clientCredentials har refreshUrl',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          oAuth2: {
            type: 'oauth2',
            flows: {
              clientCredentials: {
                tokenUrl: 'https://example.com/token',
                refreshUrl: 'https://example.com/refresh',
              },
            },
          },
        },
      },
    },
    errors: [
      {
        message:
          'En uppdateringstoken SKALL tillhandahållas för att förlänga giltighetstiden för befintliga token utan att behöva tillhandahålla referenserna igen.',
        severity: DiagnosticSeverity.Error,
        path: ['components', 'securitySchemes', 'oAuth2', 'flows'],
      },
    ],
  },
  {
    name: 'ogiltigt testfall - implicit har refreshUrl',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          oAuth2: {
            type: 'oauth2',
            flows: {
              implicit: {
                tokenUrl: 'https://example.com/token',
                refreshUrl: 'https://example.com/refresh',
              },
            },
          },
        },
      },
    },
    errors: [
      {
        message:
          'En uppdateringstoken SKALL tillhandahållas för att förlänga giltighetstiden för befintliga token utan att behöva tillhandahålla referenserna igen.',
        severity: DiagnosticSeverity.Error,
        path: ['components', 'securitySchemes', 'oAuth2', 'flows'],
      },
    ],
  },
]);

testRule('Sak15', [
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          ApiKeyQuery: {
            type: 'apiKey',
            in: 'header',
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          ApiKeyQuery: {
            type: 'apiKey',
            in: 'query',
          },
        },
      },
    },
    errors: [
      {
        message: 'API-nycklar SKALL INTE inkluderas i URL eller querysträngen',
        path: ['components', 'securitySchemes', 'ApiKeyQuery'],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);
testRule('Sak16', [
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          ApiKeyQuery: {
            type: 'apiKey',
            in: 'header',
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          ApiKeyQuery: {
            type: 'apiKey',
            in: 'query',
          },
        },
      },
    },
    errors: [
      {
        message:
          'API-nycklar SKALL inkluderas i HTTP-headern eftersom querysträngar kan sparas av klienten eller servern i okrypterat format av webbläsaren eller serverapplikationen.',
        path: ['components', 'securitySchemes', 'ApiKeyQuery'],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);
testRule('Sak17', [
  {
    name: 'giltigt testfall - regeln är inte applicerbar när headern saknas',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            security: [{ oAuth2: [] }],
            responses: {
              '200': {
                description: 'OK',
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - specifik origin med säkerhetskrav',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            security: [{ oAuth2: [] }],
            responses: {
              '200': {
                description: 'OK',
                headers: {
                  'Access-Control-Allow-Origin': {
                    schema: { type: 'string', enum: ['https://example.com'] },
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
    name: 'giltigt testfall - wildcard utan säkerhetskrav',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                headers: {
                  'Access-Control-Allow-Origin': {
                    schema: { type: 'string', enum: ['*'] },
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
    name: 'giltigt testfall - globalt säkerhetskrav åsidosätts med tom lista',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      security: [{ oAuth2: [] }],
      paths: {
        '/users': {
          get: {
            security: [],
            responses: {
              '200': {
                description: 'OK',
                headers: {
                  'Access-Control-Allow-Origin': {
                    schema: { type: 'string', enum: ['*'] },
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
    name: 'giltigt testfall - säkerhetskravet är valfritt',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            security: [{}, { oAuth2: [] }],
            responses: {
              '200': {
                description: 'OK',
                headers: {
                  'Access-Control-Allow-Origin': {
                    schema: { type: 'string', enum: ['*'] },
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
    name: 'giltigt testfall - ogiltiga typer ger inte körfel',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            security: 'oAuth2',
            responses: {
              '200': {
                description: 'OK',
                headers: {
                  'Access-Control-Allow-Origin': {
                    schema: { type: 'string', enum: '*' },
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
    name: 'ogiltigt testfall - wildcard i enum med säkerhetskrav på operationen',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            security: [{ oAuth2: [] }],
            responses: {
              '200': {
                description: 'OK',
                headers: {
                  'Access-Control-Allow-Origin': {
                    schema: { type: 'string', enum: ['https://example.com', '*'] },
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
        message:
          'CORS-headers BÖR endast användas när det är nödvändigt. Wildcard (*) i Access-Control-Allow-Origin bör inte användas för operationer som kräver autentisering eller auktorisation.',
        severity: DiagnosticSeverity.Warning,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - wildcard i const med globalt säkerhetskrav',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      security: [{ oAuth2: [] }],
      paths: {
        '/users': {
          get: {
            responses: {
              '200': {
                description: 'OK',
                headers: {
                  'Access-Control-Allow-Origin': {
                    schema: { type: 'string', const: '*' },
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
        message:
          'CORS-headers BÖR endast användas när det är nödvändigt. Wildcard (*) i Access-Control-Allow-Origin bör inte användas för operationer som kräver autentisering eller auktorisation.',
        severity: DiagnosticSeverity.Warning,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - headernamn matchas oberoende av skiftläge',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            security: [{ oAuth2: [] }],
            responses: {
              '200': {
                description: 'OK',
                headers: {
                  'access-control-ALLOW-origin': {
                    schema: { type: 'string', enum: ['*'] },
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
        message:
          'CORS-headers BÖR endast användas när det är nödvändigt. Wildcard (*) i Access-Control-Allow-Origin bör inte användas för operationer som kräver autentisering eller auktorisation.',
        severity: DiagnosticSeverity.Warning,
      },
    ],
  },
]);
testRule('Sak18', [
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          oAuth2: {
            type: 'oauth2',
            flows: {
              clientCredentials: {
                tokenUrl: 'https://example.com/token',
                refreshUrl: 'https://example.com/refresh',
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - http är ej tillåtet',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      components: {
        securitySchemes: {
          oAuth2: {
            type: 'oauth2',
            flows: {
              clientCredentials: {
                tokenUrl: 'http://example.com/token',
              },
            },
          },
        },
      },
    },
    errors: [
      {
        message: 'OAuth version 2.0 eller senare BÖR användas för auktorisation.',
        severity: DiagnosticSeverity.Warning,
      },
    ],
  },
]);
testRule('Sak24', [
  {
    name: 'giltigt testfall - regeln är inte applicerbar när felsvar saknas',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            responses: {
              '200': {
                description: 'OK',
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - felsvar utan otillåtna egenskaper',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            responses: {
              '400': {
                description: 'Error',
                content: {
                  'application/problem+json': {
                    schema: {
                      type: 'object',
                      properties: {
                        type: { type: 'string' },
                        title: { type: 'string' },
                        status: { type: 'string' },
                        detail: { type: 'string' },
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
    name: 'giltigt testfall - närliggande egenskapsnamn ger inte utfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            responses: {
              '500': {
                description: 'Error',
                content: {
                  'application/problem+json': {
                    schema: {
                      type: 'object',
                      properties: {
                        clientSecretHint: { type: 'string' },
                        sqlQueryId: { type: 'string' },
                        privateKeyRef: { type: 'string' },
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
    name: 'ogiltigt testfall - 500-svar innehåller sqlQuery',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            responses: {
              '500': {
                description: 'Error',
                content: {
                  'application/problem+json': {
                    schema: {
                      type: 'object',
                      properties: {
                        title: { type: 'string' },
                        sqlQuery: { type: 'string' },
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
        message:
          'Felmeddelanden SKALL INTE avslöja information som kan användas för att attackera ditt system.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - egenskapsnamn matchas oberoende av skiftläge och namnkonvention',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            responses: {
              '400': {
                description: 'Error',
                content: {
                  'application/problem+json': {
                    schema: {
                      type: 'object',
                      properties: {
                        sql_query: { type: 'string' },
                      },
                    },
                  },
                },
              },
              '4XX': {
                description: 'Error',
                content: {
                  'application/problem+json': {
                    schema: {
                      type: 'object',
                      properties: {
                        'Connection-String': { type: 'string' },
                      },
                    },
                  },
                },
              },
              '5XX': {
                description: 'Error',
                content: {
                  'application/problem+json': {
                    schema: {
                      type: 'object',
                      properties: {
                        CLIENTSECRET: { type: 'string' },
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
        message:
          'Felmeddelanden SKALL INTE avslöja information som kan användas för att attackera ditt system.',
        severity: DiagnosticSeverity.Error,
      },
      {
        message:
          'Felmeddelanden SKALL INTE avslöja information som kan användas för att attackera ditt system.',
        severity: DiagnosticSeverity.Error,
      },
      {
        message:
          'Felmeddelanden SKALL INTE avslöja information som kan användas för att attackera ditt system.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - otillåtna egenskaper i nästlat objekt och array',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            responses: {
              '503': {
                description: 'Error',
                content: {
                  'application/problem+json': {
                    schema: {
                      type: 'object',
                      properties: {
                        debug: {
                          type: 'object',
                          properties: {
                            internalHostName: { type: 'string' },
                          },
                        },
                        errors: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              internalIpAddress: { type: 'string' },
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
        message:
          'Felmeddelanden SKALL INTE avslöja information som kan användas för att attackera ditt system.',
        severity: DiagnosticSeverity.Error,
      },
      {
        message:
          'Felmeddelanden SKALL INTE avslöja information som kan användas för att attackera ditt system.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'giltigt testfall - otillåten egenskap under additionalProperties omfattas inte',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            responses: {
              '500': {
                description: 'Error',
                content: {
                  'application/problem+json': {
                    schema: {
                      type: 'object',
                      properties: {
                        debug: {
                          type: 'object',
                          additionalProperties: {
                            type: 'object',
                            properties: {
                              privateKey: { type: 'string' },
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
    name: 'ogiltigt testfall - otillåten egenskap i schema',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            responses: {
              '500': {
                description: 'Error',
                content: {
                  'application/problem+json': {
                    schema: {
                      allOf: [
                        {
                          type: 'object',
                          properties: {
                            databasePassword: { type: 'string' },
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
    errors: [
      {
        message:
          'Felmeddelanden SKALL INTE avslöja information som kan användas för att attackera ditt system.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - otillåten egenskap i refererat schema',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          get: {
            responses: {
              '500': {
                description: 'Error',
                content: {
                  'application/problem+json': {
                    schema: {
                      $ref: '#/components/schemas/Error',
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
          Error: {
            type: 'object',
            properties: {
              connectionString: { type: 'string' },
            },
          },
        },
      },
    },
    errors: [
      {
        message:
          'Felmeddelanden SKALL INTE avslöja information som kan användas för att attackera ditt system.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);
testRule('Sak29', [
  {
    name: 'giltigt testfall - regeln är inte applicerbar när requestBody saknas',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          post: {
            responses: {
              '200': {
                description: 'OK',
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - requestBody och 415 response',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      paths: {
        '/users': {
          post: {
            requestBody: {
              content: {
                'application/json': {},
              },
            },
            responses: {
              '201': {
                description: 'Created',
              },
              '415': {
                description: 'Unsupported Media Type',
              },
            },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - requestBody finns, utan 415 response',
    document: {
      openapi: '3.1.0',
      info: { version: 1.0 },
      paths: {
        '/users': {
          post: {
            requestBody: {
              content: {
                'application/json': {},
              },
            },
            responses: {
              '201': {
                description: 'Created',
              },
            },
          },
        },
      },
    },
    errors: [
      {
        message:
          'Man BÖR (SAK.29) respektera angiven Content-Type i header. Förfrågningar som innehåller oväntade eller saknade Content-Type headers bör avvisas med HTTP-status 415 Unsupported Media Type.',
        severity: DiagnosticSeverity.Warning,
      },
    ],
  },
]);
