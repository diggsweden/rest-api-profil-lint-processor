// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import { DiagnosticSeverity } from '@stoplight/types';
import { BaseRuleset } from './BaseRuleset.js';
import { CustomProperties } from '../ruleinterface/CustomProperties.js';
import { RuleExecutionContext } from '../util/RuleExecutionContext.js';
import { collectLinks, hasRequiredProperty } from './util/HypRulesUtil.js';

const moduleName: string = 'HypRules.js';

export class Hyp12 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Hypermedia',
    id: 'HYP.12',
  };
  given = '$.paths[*][*].responses[*].content[*].schema..properties._links';
  then = [
    {
      function: (targetVal: any, _opts: string, paths: string[]) => {
        const links = collectLinks(targetVal);

        // Not applicable (N/A) if no links are found
        if (links.length === 0) {
          return [];
        }

        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Hyp12.customProperties,
        );

        if (links.every((link) => hasRequiredProperty(link, 'href'))) {
          return [];
        }
        return [
          {
            message: this.message,
            severity: this.severity,
          },
        ];
      },
    },
  ];

  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.description = this.translate('rules.hyp12.description');
    this.message = this.translate('rules.hyp12.message');
  }
  severity = DiagnosticSeverity.Error;
}

export class Hyp15 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Hypermedia',
    id: 'HYP.15',
  };
  given = '$.paths[*][*].responses[*].content[*].schema..properties._links';
  then = [
    {
      function: (targetVal: any, _opts: string, paths: string[]) => {
        const links = collectLinks(targetVal);

        // Not applicable (N/A) if no links are found
        if (links.length === 0) {
          return [];
        }

        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Hyp15.customProperties,
        );

        if (links.every((link) => hasRequiredProperty(link, 'rel'))) {
          return [];
        }
        return [
          {
            message: this.message,
            severity: this.severity,
          },
        ];
      },
    },
  ];

  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.description = this.translate('rules.hyp15.description');
    this.message = this.translate('rules.hyp15.message');
  }
  severity = DiagnosticSeverity.Error;
}

export class Hyp17 extends BaseRuleset {
  static customProperties: CustomProperties = {
    område: 'Hypermedia',
    id: 'HYP.17',
  };
  given = '$.paths[*][*].responses[*].content[*].schema..properties._links';
  then = [
    {
      function: (targetVal: any, _opts: string, paths: string[]) => {
        const links = collectLinks(targetVal);

        // Not applicable (N/A) if no links are found
        if (links.length === 0) {
          return [];
        }

        this.trackRuleExecutionHandler(
          JSON.stringify(targetVal, null, 2),
          _opts,
          paths,
          this.severity,
          this.constructor.name,
          moduleName,
          Hyp17.customProperties,
        );

        if (links.every((link) => hasRequiredProperty(link, 'method'))) {
          return [];
        }
        return [
          {
            message: this.message,
            severity: this.severity,
          },
        ];
      },
    },
  ];

  constructor(context: RuleExecutionContext) {
    super(context);
    super.initializeFormats(['OAS3']);

    this.description = this.translate('rules.hyp17.description');
    this.message = this.translate('rules.hyp17.message');
  }
  severity = DiagnosticSeverity.Error;
}

export default { Hyp12, Hyp15, Hyp17 };
