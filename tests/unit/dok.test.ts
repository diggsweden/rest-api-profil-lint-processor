// SPDX-FileCopyrightText: 2025 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import { DiagnosticSeverity } from '@stoplight/types';
import testRule from '../util/helperTest.js';

testRule('Dok06', [
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0', description: 'Här finns det dokumentation på svenska and english.' },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - endast svenska',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0', description: 'Detta är på svenska' },
    },
    errors: [
      {
        message: 'Dokumentationen BÖR finnas på både svenska och engelska.',
        severity: DiagnosticSeverity.Warning,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - endast engelska',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0', description: 'This is in english' },
    },
    errors: [
      {
        message: 'Dokumentationen BÖR finnas på både svenska och engelska.',
        severity: DiagnosticSeverity.Warning,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - båda språken med sammansatta ord',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0', description: 'Härfinnsdetdokumentationpåsvenskaandenglish.' },
    },
    errors: [
      {
        message: 'Dokumentationen BÖR finnas på både svenska och engelska.',
        severity: DiagnosticSeverity.Warning,
      },
    ],
  },
]);
testRule('Dok07', [
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0', description: 'john' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/Dettacase': {
          get: {
            description: 'Ogiltigt testfall av CamelCase',
            parameters: [
              {
                name: 'Very_LongName',
                in: 'path',
                required: false,
              },
            ],
            responses: {
              '200': {
                description: '',
              },
            },
          },
        },
      },
    },
    errors: [
      {
        code: 'Dok07',
        message: 'Dokumentationen av ett API BÖR innehålla övergripande information om API:et.',
        path: ['info'],
        severity: DiagnosticSeverity.Warning,
        range: {
          start: {
            line: 0,
            character: 26,
          },
          end: {
            line: 0,
            character: 42,
          },
        },
      },
    ],
  },
]);
testRule('Dok08', [
  {
    name: 'ogiltigt testfall - endast info.termsOfService finns',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        termsOfService: 'https://example.se/terms',
      },
    },
    errors: [
      {
        message: 'Ett API:s servicenivå SKALL finnas tydligt beskriven i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - info.termsOfService innehåller SLA i url',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        termsOfService: 'https://url-till-servicelevel-agreement.com/api-sla',
      },
    },
    errors: [
      {
        message: 'Ett API:s servicenivå SKALL finnas tydligt beskriven i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'giltigt testfall - info.x-sla finns med samtliga tre fält',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        'x-sla': {
          availability: '99.9%',
          responseTime: 24,
          support: '24/7',
        },
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - info.x-sla finns men ett fält saknas',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        'x-sla': {
          availability: '99.9%',
          responseTime: 24,
        },
      },
    },
    errors: [
      {
        message: 'Ett API:s servicenivå SKALL finnas tydligt beskriven i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - info.x-sla finns men ett fält är tomt',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        'x-sla': {
          availability: '99.9%',
          responseTime: 24,
          support: '',
        },
      },
    },
    errors: [
      {
        message: 'Ett API:s servicenivå SKALL finnas tydligt beskriven i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'giltigt testfall - externalDocs finns med giltig url och description',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      externalDocs: {
        description: 'Text som innehåller service level agreement',
        url: 'https://sla.se',
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - externalDocs innehåller begreppet SLA',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      externalDocs: {
        description: 'Documentation of the API SLA',
        url: 'https://example.se/documentation',
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - externalDocs innehåller begreppet servicenivå',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      externalDocs: {
        description: 'Dokumentation av API:ets servicenivå',
        url: 'https://example.se/documentation',
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - externalDocs innehåller begreppet servicenivåavtal',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      externalDocs: {
        description: 'API:ets servicenivåavtal',
        url: 'https://example.se/documentation',
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - externalDocs innehåller begreppet Service Level',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      externalDocs: {
        description: 'API Service Level documentation',
        url: 'https://example.se/documentation',
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - externalDocs saknar SLA-relaterade begrepp',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      externalDocs: {
        description: 'Text som inte innehåller vad den ska',
        url: 'https://sla.se',
      },
    },
    errors: [
      {
        message: 'Ett API:s servicenivå SKALL finnas tydligt beskriven i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - externalDocs innehåller ordet förslag',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      externalDocs: {
        description: 'Förslag på framtida API-funktionalitet',
        url: 'https://example.se/documentation',
      },
    },
    errors: [
      {
        message: 'Ett API:s servicenivå SKALL finnas tydligt beskriven i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - externalDocs finns men url:en är ogiltig',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      externalDocs: {
        description: 'Text som innehåller service level agreement',
        url: 'ftp:/sla.se',
      },
    },
    errors: [
      {
        message: 'Ett API:s servicenivå SKALL finnas tydligt beskriven i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - externalDocs finns men url saknas',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      externalDocs: {
        description: 'Text som innehåller service level agreement',
      },
    },
    errors: [
      {
        message: 'Ett API:s servicenivå SKALL finnas tydligt beskriven i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - externalDocs finns men description saknas',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
      externalDocs: {
        url: 'https://example.se/sla',
      },
    },
    errors: [
      {
        message: 'Ett API:s servicenivå SKALL finnas tydligt beskriven i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'giltigt testfall - info.description innehåller samtliga tre kategorier på svenska',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        description: `
          Tillgänglighet: 99,9 % per kalendermånad.
          Svarstid: maximalt 200 ms.
          Support: vardagar 08:00-17:00.
        `,
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - info.description innehåller samtliga tre kategorier på engelska',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        description: `
          Availability: 99.9% per calendar month.
          Response time: maximum 200 ms.
          Support: business hours.
        `,
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - info.description innehåller tillgänglighet och svarstid',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        description: `
          Tillgänglighet: 99,9 %.
          Svarstid: maximalt 200 ms.
        `,
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - info.description innehåller svarstid och support',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        description: `
          Svarstid: maximalt 200 ms.
          Support: vardagar 08:00-17:00.
        `,
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - info.description innehåller tillgänglighet och support',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        description: `
          Tillgänglighet: 99,9 %.
          Support: vardagar 08:00-17:00.
        `,
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - info.description innehåller endast en kategori',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        description: 'Tillgänglighet: 99,9 %.',
      },
    },
    errors: [
      {
        message: 'Ett API:s servicenivå SKALL finnas tydligt beskriven i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - info.description innehåller flera begrepp från samma kategori',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        description: 'Availability och uptime: 99,9 %.',
      },
    },
    errors: [
      {
        message: 'Ett API:s servicenivå SKALL finnas tydligt beskriven i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - info.description innehåller endast begreppet SLA',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        description: 'SLA har ännu inte tagits fram.',
      },
    },
    errors: [
      {
        message: 'Ett API:s servicenivå SKALL finnas tydligt beskriven i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'giltigt testfall - info.termsOfService kombineras med info.x-sla',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        termsOfService: 'https://example.se/terms',
        'x-sla': {
          availability: '99.9%',
          responseTime: 24,
          support: '24/7',
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - externalDocs och info.termsOfService refererar till samma dokument',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        termsOfService: 'https://example.se/terms',
      },
      externalDocs: {
        description: 'Användarvillkor och servicenivå',
        url: 'https://example.se/terms',
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - info.termsOfService kombineras med servicenivå i info.description',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        termsOfService: 'https://example.se/terms',
        description: `
          Tillgänglighet: 99,9 %.
          Svarstid: maximalt 200 ms.
          Support: vardagar 08:00-17:00.
        `,
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - ofullständig info.x-sla men giltig externalDocs',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        'x-sla': {
          availability: '99.9%',
        },
      },
      externalDocs: {
        description: 'Dokumentation av API:ets servicenivå',
        url: 'https://example.se/documentation',
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - SLA saknas helt',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
      },
    },
    errors: [
      {
        message: 'Ett API:s servicenivå SKALL finnas tydligt beskriven i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);
testRule('Dok09', [
  {
    name: 'giltigt testfall - info.description innehåller keyword',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0', description: 'något om limits' },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - externalDocs.description innehåller keyword',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      externalDocs: { description: 'något om begränsningar' },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - info.x-limitations är definierad',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0', 'x-limitations': 'behöver bara existera utan keywords' },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - samtliga fält saknas',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
    },
    errors: [
      {
        message: 'Kända problem och begränsningar SKALL finnas tydlig beskrivna i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - fält finns men saknar samtliga keywords',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0', description: 'test' },
      externalDocs: { description: 'test' },
    },
    errors: [
      {
        message: 'Kända problem och begränsningar SKALL finnas tydlig beskrivna i dokumentationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);

testRule('Dok11', [
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        description: 'When the documentation consists of multiple paragraphs, the greater-than operator can be used.',
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - description saknas',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
    },
    errors: [
      {
        message: 'Avsikten och beteendet hos API:et SKALL beskrivas så utförligt och tydligt som möjligt.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - description finns, men innehåller endast blanksteg',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        description: '  ',
      },
    },
    errors: [
      {
        message: 'Avsikten och beteendet hos API:et SKALL beskrivas så utförligt och tydligt som möjligt.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - description finns, men är tom',
    document: {
      openapi: '3.1.0',
      info: {
        version: '1.0',
        description: '',
      },
    },
    errors: [
      {
        message: 'Avsikten och beteendet hos API:et SKALL beskrivas så utförligt och tydligt som möjligt.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);

testRule('Dok17', [
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall',
    document: {
      swagger: '2.0',
    },
    errors: [
      {
        message:
          'API specifikation BÖR dokumenteras med den senaste versionen av OpenAPI Specification. ( Linter-analysverktyget (RAP-LP) för den nationella REST API-profilen är designat för senaste major versionen av OpenAPI Specification. Använd därför denna för full täckning av de implementerade reglerna. )',
        path: ['swagger'],
        severity: DiagnosticSeverity.Warning,
      },
    ],
  },
]);

testRule('Dok19', [
  {
    name: 'giltigt testfall - GET med summary och description',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/books': {
          get: {
            description: 'Returnerar en lista på alla böcker',
            summary: 'Hämta alla böcker',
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
    name: 'giltigt testfall - path-nivå med parameters, summary och description ger inga fel',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/books/{id}': {
          summary: 'Bokresurs',
          description: 'Gemensam beskrivning för path item',
          parameters: [{ name: 'id', in: 'path', required: true }],
          get: {
            summary: 'Hämta en bok',
            description: 'Returnerar en bok',
            responses: { '200': { description: 'OK' } },
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall - POST saknar summary',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/books': {
          post: {
            description: 'Skapar en ny bok',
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
        code: 'Dok19',
        message:
          'Ett API:s resurser och de möjliga operationer som kan utföras på resursen SKALL beskrivas så utförligt och tydligt som möjligt.',
        path: ['paths', '/books', 'post'],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'ogiltigt testfall - GET saknar summary och description',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/books': {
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
    errors: [
      {
        code: 'Dok19',
        message:
          'Ett API:s resurser och de möjliga operationer som kan utföras på resursen SKALL beskrivas så utförligt och tydligt som möjligt.',
        path: ['paths', '/books', 'get'],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);

testRule('Dok20', [
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/Dettacase': {
          get: {
            description: 'Ogiltigt testfall av CamelCase',
            parameters: [
              {
                name: 'Very_LongName',
                in: 'path',
                required: false,
              },
            ],
            responses: {
              '200': {
                description: 'test',
              },
            },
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
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/Dettacase': {
          get: {
            description: 'Ogiltigt testfall av CamelCase',
            parameters: [
              {
                name: 'Very_LongName',
                in: 'path',
                required: false,
              },
            ],
            responses: {
              '200': {
                description: '',
              },
            },
          },
        },
      },
    },
    errors: [
      {
        code: 'Dok20',
        message: 'Förväntade returkoder och felkoder SKALL vara fullständigt dokumenterade.',
        path: ['paths', '/Dettacase', 'get', 'responses', '200', 'description'],
        severity: DiagnosticSeverity.Error,
        range: {
          start: {
            line: 0,
            character: 276,
          },
          end: {
            line: 0,
            character: 278,
          },
        },
      },
    ],
  },
]);
testRule('Dok21', [
  {
    name: 'ogiltigt testfall - security saknas helt',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/pets': {
          get: {
            description: 'Retrieve all pets',
          },
        },
      },
    },
    errors: [
      {
        message: 'Krav på autentisering SKALL anges i specifikationen.',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
  {
    name: 'giltigt testfall - security finns på rootnivå och består utav en tom array',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      security: [],
      paths: {
        '/pets': {
          get: {
            description: 'Retrieve all pets',
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - security finns på rootnivå och innehåller ett objekt',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      security: [
        {
          OAuth2: [],
        },
      ],
      paths: {
        '/pets': {
          get: {
            description: 'Retrieve all pets',
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - security finns på operationsnivå och består utav en tom array',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/pets': {
          get: {
            description: 'Retrieve all pets',
            security: [],
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall - security finns på operationsnivå och innehåller ett objekt',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/pets': {
          get: {
            description: 'Retrieve all pets',
            security: [
              {
                OAuth2: [],
              },
            ],
          },
        },
      },
    },
    errors: [],
  },
]);
testRule('Dok01', [
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      externalDocs: {
        description: 'API Documentation and specification',
        url: 'External link to API',
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      externalDocs: {
        //description: "API Documentation and specification",
        //url:"External link to API"
      },
    },
    errors: [
      {
        code: 'Dok01',
        path: ['externalDocs'],
        message: 'I regel BÖR dokumentationen och specifikationen för ett API finnas allmänt tillgänglig online.',
        severity: DiagnosticSeverity.Warning,
      },
    ],
  },
]);
testRule('Dok15Get', [
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/Dettacase': {
          get: {
            description: 'Ogiltigt testfall av CamelCase',
            parameters: [
              {
                name: 'Very_LongName',
                in: 'path',
                required: false,
              },
            ],

            responses: {
              '200': {
                description: 'test',
                content: {
                  'application/json': {
                    examples: 's',
                  },
                },
              },
            },
          },
        },
      },
      components: {
        schemas: {
          Error1: {
            examples: 'test',
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/Dettaarettnytttestcase': {
          get: {
            description: 'Giltigt testfall av CamelCase',
            parameters: [
              {
                name: 'VerylongName',
                in: 'path',
                required: false,
              },
            ],
            responses: {
              '200': {
                description: 'test',
                content: {
                  'application/json': {
                    schema: {
                      $ref: '#/components/schemas/Error1',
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
          Error1: {
            example: 'test',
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
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/Dettacase': {
          get: {
            description: 'Ogiltigt testfall av CamelCase',
            parameters: [
              {
                name: 'Very_LongName',
                in: 'path',
                required: false,
              },
            ],
            responses: {
              '200': {
                description: '',
                content: {
                  'application/json': {
                    test: 'ds',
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
        code: 'Dok15Get',
        message:
          'I dokumentationen av API:et SKALL exempel på API:ets fråga (eng:request) och svar (eng:reply) finnas i sin helhet.',
        path: ['paths', '/Dettacase', 'get', 'responses', '200', 'content', 'application/json'],
        severity: DiagnosticSeverity.Error,
        range: {
          start: {
            line: 0,
            character: 309,
          },
          end: {
            line: 0,
            character: 321,
          },
        },
      },
    ],
  },
  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/Dettacase': {
          get: {
            description: 'Ogiltigt testfall av CamelCase',
            parameters: [
              {
                name: 'Very_LongName',
                in: 'path',
                required: false,
              },
            ],
            responses: {
              '200': {
                description: '',
                content: {
                  'application/json': {
                    schema: {
                      $ref: '#/components/schemas/Error1',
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
          Error1: {},
        },
      },
    },
    errors: [
      {
        code: 'Dok15Get',
        message:
          'I dokumentationen av API:et SKALL exempel på API:ets fråga (eng:request) och svar (eng:reply) finnas i sin helhet.',
        path: ['paths', '/Dettacase', 'get', 'responses', '200', 'content', 'application/json'],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);

testRule('Dok15ReqBody', [
  {
    name: 'giltigt testfall med inline examples',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/Dettacase': {
          post: {
            requestBody: {
              content: {
                'application/json': {
                  examples: 's',
                },
              },
              '200': {
                description: 'test',
              },
            },
            description: 'Ogiltigt testfall av CamelCase',
            parameters: [
              {
                name: 'Very_LongName',
                in: 'path',
                required: false,
              },
            ],

            responses: {},
          },
        },
      },
      components: {
        schemas: {
          Error1: {
            examples: 'test',
          },
        },
      },
    },
    errors: [],
  },
  {
    name: 'giltigt testfall med schemaRef example(follow)',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/Dettacase': {
          post: {
            requestBody: {
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/Answer1',
                  },
                },
              },
            },
            description: 'Ogiltigt testfall av CamelCase',
            parameters: [
              {
                name: 'Very_LongName',
                in: 'path',
                required: false,
              },
            ],

            responses: {},
          },
        },
      },
      components: {
        schemas: {
          Answer1: {
            example: 'test',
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
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/Dettacase': {
          post: {
            requestBody: {
              content: {
                'application/json': {
                  inteexamples: 's',
                },
              },
              description: 'Ogiltigt testfall av CamelCase',
              parameters: [
                {
                  name: 'Very_LongName',
                  in: 'path',
                  required: false,
                },
              ],

              responses: {
                '200': {
                  description: 'test',
                },
              },
            },
          },
        },
      },
      components: {
        schemas: {
          Error1: {},
        },
      },
    },
    errors: [
      {
        code: 'Dok15ReqBody',
        message:
          'I dokumentationen av API:et SKALL exempel på API:ets fråga (eng:request) och svar (eng:reply) finnas i sin helhet.',
        path: ['paths', '/Dettacase', 'post', 'requestBody', 'content', 'application/json'],
        severity: DiagnosticSeverity.Error,
        range: {
          start: {
            line: 0,
            character: 172,
          },
          end: {
            line: 0,
            character: 191,
          },
        },
      },
    ],
  },
  {
    name: 'ogiltigt testfall med schemaRef example (follow)',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      paths: {
        '/Dettacase': {
          post: {
            requestBody: {
              content: {
                'application/json': {
                  schema: {
                    $ref: '#/components/schemas/Answer1',
                  },
                },
              },
              description: 'Ogiltigt testfall av CamelCase',
              parameters: [
                {
                  name: 'Very_LongName',
                  in: 'path',
                  required: false,
                },
              ],

              responses: {
                '200': {
                  description: 'test',
                },
              },
            },
          },
        },
      },
      components: {
        schemas: {
          Answer1: {},
        },
      },
    },
    errors: [
      {
        code: 'Dok15ReqBody',
        message:
          'I dokumentationen av API:et SKALL exempel på API:ets fråga (eng:request) och svar (eng:reply) finnas i sin helhet.',
        path: ['paths', '/Dettacase', 'post', 'requestBody', 'content', 'application/json'],
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);
testRule('Dok01', [
  {
    name: 'giltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      externalDocs: {
        description: 'API Documentation and specification',
        url: 'External link to API',
      },
    },
    errors: [],
  },
  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: { version: '1.0' },
      servers: [{ url: 'https://example.com/my-api/v1' }],
      externalDocs: {
        //description: "API Documentation and specification",
        //url:"External link to API"
      },
    },
    errors: [
      {
        code: 'Dok01',
        path: ['externalDocs'],
        message: 'I regel BÖR dokumentationen och specifikationen för ett API finnas allmänt tillgänglig online.',
        severity: DiagnosticSeverity.Warning,
      },
    ],
  },
]);

testRule('Dok03Info', [
  {
    name: 'giltigt testfall',
    document: {
      servers: [
        {
          url: 'https://pets.se/dsa/v1',
        },
      ],
      openapi: '3.1.0',
      info: {
        version: '21.0.0',
        title: 'AME',
        description: 'API message',
        termsOfService: 'http://swagger.io/terms/',
      },
    },
    errors: [],
  },

  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: {},
    },
    errors: [
      {
        code: 'Dok03Info',
        path: ['info'],
        message:
          'Dokumentationen för ett API SKALL innehålla följande: Om API, Användarvillkor, Datamodell för representation av resurser, Krav på autentisering, Livscykelhantering och versionshantering, Kontaktuppgifter.' +
          '[ info objektet bör ha title, version , description, termsOfService, contact , license ]',
        severity: DiagnosticSeverity.Error,
      },
    ],
  },
]);

testRule('Dok03ContactName', [
  {
    name: 'giltigt testfall',
    document: {
      servers: [
        {
          url: 'https://pets.se/dsa/v1',
        },
      ],
      openapi: '3.1.0',
      info: {
        contact: {
          name: 'Swagger AP',
        },
      },
    },
    errors: [],
  },

  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: {
        contact: {
          nname: 'Swagger AP',
        },
      },
    },
    errors: [
      {
        code: 'Dok03ContactName',
        path: ['info', 'contact'],
        message:
          'Dokumentationen för ett API SKALL innehålla följande: Om API, Användarvillkor, Datamodell för representation av resurser, Krav på autentisering, Livscykelhantering och versionshantering, Kontaktuppgifter.' +
          '(Contact saknar name)',
      },
    ],
  },
]);

testRule('Dok03ContactEmail', [
  {
    name: 'giltigt testfall',
    document: {
      servers: [
        {
          url: 'https://pets.se/dsa/v1',
        },
      ],
      openapi: '3.1.0',
      info: {
        contact: {
          email: 'email@email.com',
        },
      },
    },
    errors: [],
  },

  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: {
        contact: {
          gemail: 'abce@emil.com',
        },
      },
    },
    errors: [
      {
        code: 'Dok03ContactEmail',
        path: ['info', 'contact'],
        message:
          'Dokumentationen för ett API SKALL innehålla följande: Om API, Användarvillkor, Datamodell för representation av resurser, Krav på autentisering, Livscykelhantering och versionshantering, Kontaktuppgifter.(Contact saknar email)',
      },
    ],
  },
]);

testRule('Dok03ContactUrl', [
  {
    name: 'giltigt testfall',
    document: {
      servers: [
        {
          url: 'https://pets.se/dsa/v1',
        },
      ],
      openapi: '3.1.0',
      info: {
        contact: {
          url: 'http://swagger.io',
        },
      },
    },
    errors: [],
  },

  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: {
        contact: {
          uuuurll: 'http://swagger.io',
        },
      },
    },
    errors: [
      {
        code: 'Dok03ContactUrl',
        path: ['info', 'contact'],
        message:
          'Dokumentationen för ett API SKALL innehålla följande: Om API, Användarvillkor, Datamodell för representation av resurser, Krav på autentisering, Livscykelhantering och versionshantering, Kontaktuppgifter.(Contact saknar url)',
      },
    ],
  },
]);

testRule('Dok03Contact', [
  {
    name: 'giltigt testfall',
    document: {
      servers: [
        {
          url: 'https://pets.se/dsa/v1',
        },
      ],
      openapi: '3.1.0',
      info: {
        contact: {},
      },
    },
    errors: [],
  },

  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: {
        ccontact: {},
      },
    },
    errors: [
      {
        code: 'Dok03Contact',
        path: ['info'],
        message:
          'Dokumentationen för ett API SKALL innehålla följande: Om API, Användarvillkor, Datamodell för representation av resurser, Krav på autentisering, Livscykelhantering och versionshantering, Kontaktuppgifter.(Saknar contact objektet)',
      },
    ],
  },
]);

testRule('Dok03License', [
  {
    name: 'giltigt testfall',
    document: {
      servers: [
        {
          url: 'https://pets.se/dsa/v1',
        },
      ],
      openapi: '3.1.0',
      info: {
        license: {},
      },
    },
    errors: [],
  },

  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: {
        lllllicense: {},
      },
    },
    errors: [
      {
        code: 'Dok03License',
        path: ['info'],
        message:
          'Dokumentationen för ett API SKALL innehålla följande: Om API, Användarvillkor, Datamodell för representation av resurser, Krav på autentisering, Livscykelhantering och versionshantering, Kontaktuppgifter.(Saknar license objektet)',
      },
    ],
  },
]);

testRule('Dok03LicenseUrl', [
  {
    name: 'giltigt testfall',
    document: {
      servers: [
        {
          url: 'https://pets.se/dsa/v1',
        },
      ],
      openapi: '3.1.0',
      info: {
        license: {
          url: 'https://pets.se/dsa/v1',
        },
      },
    },
    errors: [],
  },

  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: {
        license: {
          uuuuuuurl: '',
        },
      },
    },
    errors: [
      {
        code: 'Dok03LicenseUrl',
        path: ['info', 'license'],
        message:
          'Dokumentationen för ett API SKALL innehålla följande: Om API, Användarvillkor, Datamodell för representation av resurser, Krav på autentisering, Livscykelhantering och versionshantering, Kontaktuppgifter.(license saknar url)',
      },
    ],
  },
]);

testRule('Dok03LicenseName', [
  {
    name: 'giltigt testfall',
    document: {
      servers: [
        {
          url: 'https://pets.se/dsa/v1',
        },
      ],
      openapi: '3.1.0',
      info: {
        license: {
          name: 'this name',
        },
      },
    },
    errors: [],
  },

  {
    name: 'ogiltigt testfall',
    document: {
      openapi: '3.1.0',
      info: {
        license: {
          nnnnnnname: 'this is name',
        },
      },
    },
    errors: [
      {
        code: 'Dok03LicenseName',
        path: ['info', 'license'],
        message:
          'Dokumentationen för ett API SKALL innehålla följande: Om API, Användarvillkor, Datamodell för representation av resurser, Krav på autentisering, Livscykelhantering och versionshantering, Kontaktuppgifter.(license saknar name)',
      },
    ],
  },
]);
