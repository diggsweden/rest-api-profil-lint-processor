// SPDX-FileCopyrightText: 2025 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import { enumeration, truthy, falsy, undefined as undefinedFunc, pattern, schema } from '@stoplight/spectral-functions';
import { DiagnosticSeverity } from '@stoplight/types';
import { BaseRuleset } from './BaseRuleset.js';
import { CustomProperties } from '../ruleinterface/CustomProperties.js';
import { SakBaseApiKeyRule } from './rulesetUtil.js';
import { RuleExecutionContext } from '../util/RuleExecutionContext.js';
import { isWithinCheckedSchemaParts, normalizePropertyName } from './util/SakRulesUtil.js';
//import Format from "@stoplight/spectral-formats";

const moduleName: string = 'SakRules.js';

export class Sak01 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Säkerhet',
    id: 'SAK.01',
  };
  given = '$.servers[*].url';
  then = [
    {
      function: (targetVal: any, _opts: string, paths: string[]) => {
        const urlPattern = new RegExp('^https://.+$');

        const valid = urlPattern.test(targetVal);

        if (valid) {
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
          Sak01.customProperties,
        );
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.message = this.translate('rules.sak01.message');
  }
  severity = DiagnosticSeverity.Error;
}
export class Sak09 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Säkerhet',
    id: 'SAK.09',
  };
  given = '$.components.securitySchemes[*]';
  then = [
    {
      field: 'scheme',
      function: pattern,
      functionOptions: {
        notMatch: 'basic',
      },
    },
    {
      field: 'scheme',
      function: pattern,
      functionOptions: {
        notMatch: 'digest',
      },
    },
    {
      field: 'scheme',
      function: (targetVal: string, _opts: string, paths: string[]) => {
        if (targetVal) {
          this.trackRuleExecutionHandler(
            JSON.stringify(targetVal, null, 2),
            _opts,
            paths,
            this.severity,
            this.constructor.name,
            moduleName,
            Sak09.customProperties,
          );
        }
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.description = this.translate('rules.sak09.description');
    this.message = this.translate('rules.sak09.message');
  }
  severity = DiagnosticSeverity.Error;
}
export class Sak10 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Säkerhet',
    id: 'SAK.10',
  };
  given = '$..components.securitySchemes[?(@ && @.scheme)]';
  then = [
    {
      field: 'scheme',
      function: pattern,
      functionOptions: {
        match: 'bearer',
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
          Sak10.customProperties,
        );
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.description = this.translate('rules.sak10.description');
    this.message = this.translate('rules.sak10.message');
  }
  severity = DiagnosticSeverity.Error;
}

export class Sak11 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Säkerhet',
    id: 'SAK.11',
  };

  description = 'OAuth 2.0 authorizationCode- och password-flow SKALL ha attributet refreshUrl definierat.';

  message =
    'En uppdateringstoken SKALL tillhandahållas för att förlänga giltighetstiden för befintliga token utan att behöva tillhandahålla referenserna igen.';

  given = ['$.components.securitySchemes[?(@.type=="oauth2")]'];

  then = [
    {
      function: (targetVal: any, _opts: string, context: any) => {
        const result: any[] = [];
        const flows = targetVal.flows;

        if (!flows) {
          result.push({
            message:
              'En uppdateringstoken SKALL tillhandahållas för att förlänga giltighetstiden för befintliga token utan att behöva tillhandahålla referenserna igen.',
            severity: this.severity,
            path: [...context.path, 'flows'],
          });
          return result;
        }

        if (!flows.authorizationCode?.refreshUrl && !flows.password?.refreshUrl) {
          result.push({
            message:
              'En uppdateringstoken SKALL tillhandahållas för att förlänga giltighetstiden för befintliga token utan att behöva tillhandahålla referenserna igen.',
            severity: this.severity,
            path: [...context.path, 'flows'],
          });
          return result;
        }

        return result;
      },
    },
    {
      function: (targetVal: any, _opts: string, paths: string[]) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Sak11.customProperties,
        );
      },
    },
  ];

  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);
  }

  severity = DiagnosticSeverity.Error;
}

export class Sak15 extends SakBaseApiKeyRule {
  static customProperties: CustomProperties = {
    område: 'Säkerhet',
    id: 'SAK.15',
  };
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.description = '-';
    this.message = this.translate('rules.sak15.message');
  }

  protected validate(targetVal: any): any[] {
    const result: any[] = [];
    if (targetVal.in && targetVal.in.toLowerCase() === 'query') {
      result.push({
        message: this.message,
        severity: this.severity,
      });
    }
    return result;
  }
  protected getCustomProperties(): CustomProperties {
    return Sak15.customProperties;
  }
  protected getModuleName(): string {
    return moduleName;
  }
}

export class Sak16 extends SakBaseApiKeyRule {
  static customProperties: CustomProperties = {
    område: 'Säkerhet',
    id: 'SAK.16',
  };
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.description = this.translate('rules.sak16.description');
    this.message = this.translate('rules.sak16.message');
  }
  severity = DiagnosticSeverity.Error;

  protected getCustomProperties(): CustomProperties {
    return Sak16.customProperties;
  }
  protected getModuleName(): string {
    return moduleName;
  }
  protected validate(targetVal: any): any[] {
    const result: any[] = [];
    if (targetVal.in?.toLowerCase() !== 'header') {
      result.push({
        message: this.message,
        severity: this.severity,
      });
    }
    return result;
  }
}
export class Sak18 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Säkerhet',
    id: 'SAK.18',
  };
  given =
    "$..[securitySchemes][?(@ && @.type=='oauth2' && @.flows ? true : false)][*].[?(@property && @property.match(/Url$/i))]";
  then = [
    {
      function: pattern,
      functionOptions: {
        notMatch: '^http:',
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
          Sak18.customProperties,
        );
      },
    },
  ];
  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.description = this.translate('rules.sak18.description');
    this.message = this.translate('rules.sak18.message');
  }
  severity = DiagnosticSeverity.Warning;
}

export class Sak24 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Säkerhet',
    id: 'SAK.24',
  };
  // Exact match, ignoring case, '_', '-' and whitespace. Extend the list when needed.
  static forbiddenProperties = [
    'sqlQuery',
    'connectionString',
    'databasePassword',
    'internalIpAddress',
    'internalHostName',
    'privateKey',
    'clientSecret',
  ].map(normalizePropertyName);

  given = '$.paths[*][*].responses[?(@property.match(/^[45]([0-9]{2}|XX)$/))].content[*].schema..properties[*]~';
  then = [
    {
      function: (targetVal: string, _opts: string, context: any) => {
        const propertyName = normalizePropertyName(String(targetVal));
        if (isWithinCheckedSchemaParts(context.path) && Sak24.forbiddenProperties.includes(propertyName)) {
          return [
            {
              message: this.message,
              severity: this.severity,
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
          Sak24.customProperties,
        );
      },
    },
  ];

  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);
    
    this.description = this.translate('');
    this.message = this.translate('rules.sak24.message');
  }
  severity = DiagnosticSeverity.Error;
}

export class Sak26 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Säkerhet',
    id: 'SAK.26',
  };
  // Exact match, ignoring case, '_', '-' and whitespace. Also covers stack_trace and exception_stack_trace.
  static forbiddenProperties = ['stackTrace', 'exceptionStackTrace'].map((name) => normalizePropertyName(name));

  given = '$.paths[*][*].responses[?(@property.match(/^[45]([0-9]{2}|XX)$/))].content[*].schema..properties[*]~';
  then = [
    {
      function: (targetVal: string, _opts: string, context: any) => {
        const propertyName = normalizePropertyName(String(targetVal));
        if (isWithinCheckedSchemaParts(context.path) && Sak26.forbiddenProperties.includes(propertyName)) {
          return [
            {
              message: this.message,
              severity: this.severity,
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
          Sak26.customProperties,
        );
      },
    },
  ];

  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.description = '';
    this.message = this.translate('rules.sak26.message');
  }
  severity = DiagnosticSeverity.Error;
}

export class Sak29 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Säkerhet',
    id: 'SAK.29',
  };
  given = '$.paths[*][post,put,patch,delete,options]';
  then = [
    {
      function: (targetVal: any, _opts: string, paths: string[]) => {
        if (!targetVal?.requestBody) {
          return [];
        }

        const response415 = targetVal.responses && (targetVal.responses['415'] || targetVal.responses[415]);

        if (response415) {
          return [];
        }

        return [
          {
            message: this.message,
            severity: this.severity,
            paths,
          },
        ];
      },
    },
    {
      function: (targetVal: any, _opts: string, paths: string[]) => {
        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Sak29.customProperties,
        );
      },
    },
  ];

  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.description = '';
    this.message = this.translate('rules.sak29.message');
  }

  severity = DiagnosticSeverity.Warning;
}
export default { Sak09, Sak10, Sak11, Sak15, Sak16, Sak18, Sak24, Sak26, Sak29 };
