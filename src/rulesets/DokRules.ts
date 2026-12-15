
// SPDX-FileCopyrightText: 2025 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import { CustomProperties } from '../ruleinterface/CustomProperties.js';
import { BaseRuleset } from './BaseRuleset.js';
import { truthy, falsy, pattern } from '@stoplight/spectral-functions';
import { DiagnosticSeverity } from '@stoplight/types';
import { Dok03Base } from './rulesetUtil.js';
import { Dok15Base } from './rulesetUtil.js';
import { commonEnglishWords, commonSwedishWords } from './constants/CommonWords.js';
import {
  OpenAPIObject,
  OperationObject,
  PathItemObject,
  PathsObject,
  SecurityRequirementObject,
} from '../types/openapi-3.0.js';
import { RuleExecutionContext } from '../util/RuleExecutionContext.js';
import { translator } from '../i18n.js';

const moduleName: string = 'DokRules.js';

export class Dok15Get extends Dok15Base {
  given = '$.paths[*][*].responses[*].content.application/json';
  then = [
    {
      function: (targetVal: any, _opts: string, paths: string[]) => {
        return super.test(targetVal, _opts, paths);
      },
    },
    {
      function: (targetVal: string, _opts: string, paths: string[]) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Dok15Base.customProperties,
        );
      },
    },
  ];
}

export class Dok15ReqBody extends Dok15Base {
  given = '$.paths[*][?(@ != "get")].requestBody.content.application/json';
  then = [
    {
      function: (targetVal: any, _opts: string, paths: string[]) => {
        return super.test(targetVal, _opts, paths);
      },
    },
    {
      function: (targetVal: string, _opts: string, paths: string[]) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Dok15Base.customProperties,
        );
      },
    },
  ];
}

export class Dok17 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.17',
  };
  given = '$';
  then = [
    {
      field: 'swagger',
      function: falsy,
    },
    {
      field: 'openapi',
      function: pattern,
      functionOptions: {
        // Matcha pattern 3.x.y och major version större än 3
        match: '^(3|[4-9]|[1-9]\\d+)\\.\\d+\\.\\d+$',
      },
    },
    {
      function: (targetVal: string, _opts: string, paths: string[]) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Dok17.customProperties,
        );
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS2', 'OAS3']);    

    this.description = this.translate('rules.dok17.description');
    this.message = this.translate('rules.dok17.message') + this.description;
  }
  severity = DiagnosticSeverity.Warning;
}

export class Dok20 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.20',
  };
  given = '$.paths[*][*].responses[*]';
  then = [
    {
      field: 'description',
      function: truthy,
    },
    {
      function: (targetVal: string, _opts: string, paths: string[]) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Dok20.customProperties,
        );
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.message = this.translate('rules.dok20.message');
  }
  severity = DiagnosticSeverity.Error;
}
export class Dok06 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.06',
  };
  given = '$.info.description';
  then = [
    {
      function: (targetVal: string, _opts: string, paths: string[]) => {
        const lowerCaseDescriptionList = targetVal.toLowerCase().match(/[a-zåäö]+/gi) || [];

        const containsEnglish = lowerCaseDescriptionList.some((word) => commonEnglishWords.includes(word));
        const containsSwedish = lowerCaseDescriptionList.some((word) => commonSwedishWords.includes(word));

        if (!containsEnglish || !containsSwedish) {
          return [
            {
              message: this.message,
              severity: this.severity,
              paths: paths,
            },
          ];
        } else {
          return [];
        }
      },
    },
    {
      function: (targetVal: string, _opts: string, paths: string[]) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Dok06.customProperties,
        );
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.message = this.translate('rules.dok06.message');
  }
  severity = DiagnosticSeverity.Warning;
}
export class Dok07 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.07',
  };
  given = '$.info';
  then = [
    {
      field: 'description',
      function: truthy,
    },
    {
      function: (targetVal: string, _opts: string, paths: string[]) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Dok07.customProperties,
        );
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.message = this.translate('rules.dok07.message');
  }
  severity = DiagnosticSeverity.Warning;
}
export class Dok08 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.08',
  };
  given = '$';
  then = [
    {
      function: (targetVal: any, _opts: string, paths: string[]) => {
        const isValidUrl = (url: string): boolean => {
          try {
            const parsedUrl = new URL(url);

            return ['http:', 'https:'].includes(
              parsedUrl.protocol,
            );
          } catch {
            return false;
          }
        };
        const hasValidSlaFields = (sla: any): boolean => {
          return !!(sla?.availability && sla?.responseTime && sla?.support);
        };

        const includesSlaTerm = (description: string): boolean => {
          const slaPattern =
            /(?<![\p{L}\p{N}])(?:sla|service[- ]level(?:[- ]agreement)?|servicenivå(?:er|avtal)?)(?![\p{L}\p{N}])/iu;

          return slaPattern.test(description);
        };
        const hasServiceLevelDescription = (
          description: string,
        ): boolean => {
        
          const patterns = [
            /availability|uptime|tillgänglighet/iu,
            /response[- ]time|latency|svarstid|responstid/iu,
            /support|incidenthantering|incident management/iu,
          ];

          const matches = patterns.filter((pattern) =>
            pattern.test(description),
          ).length;

          return matches >= 2;
        };
        // 1. Strukturerad information om servicenivåer
        const customSlaField = targetVal?.info?.['x-sla'];

        if (customSlaField && hasValidSlaFields(customSlaField)) {
          return [];
        }

        // 2. Hänvisning till extern dokumentation om servicenivåer
        const externalDocs = targetVal?.externalDocs;
        if (
          typeof externalDocs?.description === 'string' &&
          typeof externalDocs?.url === 'string' &&
          isValidUrl(externalDocs.url) &&
          includesSlaTerm(externalDocs.description)
        ) {
          return [];
        }

        // 3. Information om servicenivå i API-beskrivningen
        const description = targetVal?.info?.description;

        if (
          typeof description === 'string' &&
          hasServiceLevelDescription(description)
        ) {
          return [];
        }

        return [
          {
            message: this.message,
            severity: this.severity,
            paths: paths,
          },
        ];
      },
    },
    {
      function: (targetVal: string, _opts: string, paths: string[]) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Dok08.customProperties,
        );
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.message = this.translate('rules.dok08.message');
  }
  severity = DiagnosticSeverity.Error;
}
export class Dok09 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.09',
  };
  given = '$';
  then = [
    {
      function: (targetVal: any, _opts: string, paths: string[]) => {
        const includesLimitTerm = (description: string): boolean => {
          if (description) {
            const limitTerms = ['limit', 'begränsning', 'problem'];
            return limitTerms.some((term) => description.includes(term));
          } else {
            return false;
          }
        };

        const externalDocs = targetVal?.externalDocs;
        const info = targetVal?.info;
        if (
          info?.['x-limitations'] ||
          includesLimitTerm(info?.description?.toLowerCase()) ||
          includesLimitTerm(externalDocs?.description?.toLowerCase())
        ) {
          return [];
        }

        return [
          {
            message: this.message,
            severity: this.severity,
            paths: paths,
          },
        ];
      },
    },
    {
      function: (targetVal: string, _opts: string, paths: string[]) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Dok09.customProperties,
        );
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.message = this.translate('rules.dok09.message');
  }
  severity = DiagnosticSeverity.Error;
}

export class Dok11 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.11',
  };
  given = '$.info';
  then = [
    {
      function: (targetVal: any, _opts: string, paths: string[]) => {
        const description = targetVal.description;
        if (!description || typeof description !== 'string' || description.trim() === '') {
          return [
            {
              message: this.message,
              severity: this.severity,
              paths: paths,
            },
          ];
        }
        return [];
      },
    },
    {
      function: (targetVal: string, _opts: string, paths: string[]) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Dok11.customProperties,
        );
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.message = this.translate('rules.dok11.message');
  }
  severity = DiagnosticSeverity.Error;
}

export class Dok19 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.19',
  };
  given = '$.paths[*][get,post,put,patch,delete]';
  then = [
    {
      field: 'summary',
      function: truthy,
    },
    {
      field: 'description',
      function: truthy,
    },
    {
      function: (targetVal: string, _opts: string, paths: string[]) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Dok19.customProperties,
        );
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.message = this.translate('rules.dok19.message');
  }
  severity = DiagnosticSeverity.Error;
}
export class Dok21 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.21',
  };
  given = '$';
  then = [
    {
      function: (targetVal: OpenAPIObject, _opts: string, paths: string[]) => {
        const rootSecurity: SecurityRequirementObject[] | undefined = targetVal.security;

        if (rootSecurity) {
          if (Array.isArray(rootSecurity)) {
            return [];
          }
        }

        const hasSecurityInAnyPath = (paths: PathsObject | undefined): boolean => {
          if (!paths) return false;
          return Object.values(paths).some((pathItem: PathItemObject | undefined) => {
            if (!pathItem) return false;

            return (Object.keys(pathItem) as (keyof PathItemObject)[])
              .filter((k) => ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'].includes(k))
              .some((k) => {
                const op = pathItem[k] as OperationObject | undefined;
                return op?.security;
              });
          });
        };

        if (hasSecurityInAnyPath(targetVal.paths)) {
          return [];
        }

        return [
          {
            message: this.message,
            severity: this.severity,
            paths: paths,
          },
        ];
      },
    },
    {
      function: (targetVal: string, _opts: string, paths: string[]) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Dok21.customProperties,
        );
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.message = this.translate('rules.dok21.message');
  }
  severity = DiagnosticSeverity.Error;
}
export class Dok01 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.01',
  };
  given = '$';
  then = [
    {
      function: (targetVal, _opts, paths) => {
        let obj: any = [];
        if (targetVal.hasOwnProperty('externalDocs')) {
          this.trackRuleExecutionHandler(
            JSON.stringify(targetVal, null, 2),
            _opts,
            paths,
            this.severity,
            this.constructor.name,
            moduleName,
            Dok01.customProperties,
          );

          obj = targetVal['externalDocs'];
          if (obj === null) {
            return [
              {
                path: ['externalDocs'],
                message: this.message,
                severity: this.severity,
              },
            ];
          }
          const hasValidDescription =
            obj.hasOwnProperty('description') && obj.description != null && obj.description.toString().trim() !== '';
          const hasValidUrl = obj.hasOwnProperty('url') && obj.url != null && obj.url.toString().trim() !== '';
          if (!hasValidDescription || !hasValidUrl) {
            return [
              {
                path: ['externalDocs'],
                message: this.message,
                severity: this.severity,
              },
            ];
          }
        }
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.message = this.translate('rules.dok01.message');
  }
  severity = DiagnosticSeverity.Warning;
}

/**
 * Dok03Info
 */
export class Dok03Info extends Dok03Base {
  constructor(context: RuleExecutionContext) {
    super(context);


    this.message = this.description + this.translate('rules.dok03.info.message');
  }

  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.03',
  };
  given = '$.info';
  then = [
    {
      field: 'version',
      function: truthy,
    },
    {
      field: 'title',
      function: truthy,
    },
    {
      field: 'description',
      function: truthy,
    },
    {
      field: 'termsOfService',
      function: truthy,
    },

    {
      function: (targetVal, _opts, paths) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Dok03Info.customProperties,
        );
      },
    },
  ];
}

export class Dok03ContactName extends Dok03Base {
  constructor(context: RuleExecutionContext) {
    super(context);


    this.message = this.description + this.translate('rules.dok03.contactName.message');
  }
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.03',
  };
  given = '$.info.contact';

  then = [
    {
      field: 'name',
      function: truthy,
    },
  ];
}

export class Dok03ContactEmail extends Dok03Base {
  constructor(context: RuleExecutionContext) {
    super(context);

    this.message = this.description + this.translate('rules.dok03.contactEmail.message');
  }
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.03',
  };
  given = '$.info.contact';

  then = [
    {
      field: 'email',
      function: truthy,
    },
  ];
}

export class Dok03ContactUrl extends Dok03Base {
    constructor(context: RuleExecutionContext) {
    super(context);

    this.message = this.description + this.translate('rules.dok03.contactUrl.message');
  }
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.03',
  };
  given = '$.info.contact';

  then = [
    {
      field: 'url',
      function: truthy,
    },
  ];
}

export class Dok03Contact extends Dok03Base {
    constructor(context: RuleExecutionContext) {
    super(context);

    this.message = this.description + this.translate('rules.dok03.contact.message');
  }
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.03',
  };
  given = '$.info';

  then = [
    {
      field: 'contact',
      function: truthy,
    },
  ];
}

export class Dok03License extends Dok03Base {
  constructor(context: RuleExecutionContext) {
    super(context);


    this.message = this.description + this.translate('rules.dok03.license.message');
  }
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.03',
  };
  given = '$.info';

  then = [
    {
      field: 'license',
      function: truthy,
    },
  ];
}

export class Dok03LicenseUrl extends Dok03Base {
    constructor(context: RuleExecutionContext) {
    super(context);

    this.message = this.description + this.translate('rules.dok03.licenseUrl.message');
  }
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.03',
  };
  given = '$.info.license';

  then = [
    {
      field: 'url',
      function: truthy,
    },
  ];
}

export class Dok03LicenseName extends Dok03Base {
    constructor(context: RuleExecutionContext) {
    super(context);

    this.message = this.description + this.translate('rules.dok03.licenseName.message');
  }
  static customProperties: CustomProperties = {
    område: 'Dokumentation',
    id: 'DOK.03',
  };
  given = '$.info.license';

  then = [
    {
      field: 'name',
      function: truthy,
    },
  ];
}

export default {
  Dok20,
  Dok19,
  Dok07,
  Dok01,
  Dok17,
  Dok15Get,
  Dok15ReqBody,
  Dok03Info,
  Dok03Contact,
  Dok03License,
  Dok03ContactEmail,
  Dok03ContactName,
  Dok03ContactUrl,
  Dok03LicenseUrl,
  Dok03LicenseName,
};
