// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import * as fs from 'node:fs';
import { Document } from '@stoplight/spectral-core';
import Parsers from '@stoplight/spectral-parsers';
import { Express } from 'express';
import * as yaml from 'js-yaml'
import { decodeBase64String, processApiSpec, logError } from '../util/apiUtil.js';
import { importAndCreateRuleInstances } from '../util/ruleUtil.js';
import { ApiInfo } from '../model/ApiInfo.js';
import { ExcelReportProcessor } from '../report/excelReportProcessor.js';
import { DiagnosticReport, RapLPDiagnostic } from '../util/RapLPDiagnostic.js';
import * as IssueHelper from '../util/RapLPIssueHelpers.js';
import { parseApiSpecInput, detectSpecFormatPreference } from '../util/validateUtil.js';
import { ProblemDetailsDTO } from '../model/ProblemDetailsDto.js';
import { SpecValidationRequestDto } from '../model/SpecValidationRequestDto.js';
import { ERROR_TYPE, RapLPBaseApiError, sendProblem } from '../util/RapLPBaseApiErrorHandling.js';
import type { IParser } from '@stoplight/spectral-parsers';
import { RuleExecutionContext } from '../util/RuleExecutionContext.js';
import { parseRuleCategories, resolveRuleCategories, RULE_REGISTRY } from '../rulesets/util/ruleModules.js';
import { getAllRules } from '../util/ruleUtil.js';
import { mapValidationExecutionError } from '../util/mapValidationExecutionError.js';
import { AggregateError } from '../util/RapLPCustomErrorInfo.js';

import { validateConcurrencyLimit } from '../util/validationConcurrencyLimit.js';
import { measure } from '../util/performance.js';
import crypto from 'node:crypto';
import { resolveLocale, translator } from '../i18n.js';
import { StatisticsService } from '../statistics/StatisticsService.js';

const PRODUCTION_URL = 'https://raplp.digg.se';

const apiSpecInfo = (
  yaml.load(fs.readFileSync(new URL('../../rap-lp-openapi.yaml', import.meta.url), 'utf8')) as {
    info: { title: string; version: string; 'x-api-released': string; 'x-api-status': string };
  }
).info;

declare var AggregateError: {
  prototype: AggregateError;
  new (errors: any[], message?: string): AggregateError;
};

export const registerValidationRoutes = (app: Express, statisticsService?: StatisticsService) => {
  // Route for raw content upload.
  app.get('/api/v1/validation/rules', (req, res) => {
    const locale = res.locals?.locale ?? resolveLocale();
    const t = translator(locale);

    res.send(
      RULE_REGISTRY.map((entry) => ({
        rule: entry.rule,
        description: t(entry.descriptionKey),
      })),
    );
  });

  app.get('/api/v1/validation/all-rules', (req, res) => {
    res.send(getAllRules());
  });

  app.get('/api/v1/api-info', async (req, res, next) => {
    const baseUrl = process.env.RAP_LP_PUBLIC_BASE_URL?.replace(/\/+$/, '') || PRODUCTION_URL;
    res.send(
      new ApiInfo(
        apiSpecInfo.title,
        apiSpecInfo.version,
        apiSpecInfo['x-api-released'],
        `${baseUrl}/api/v1/docs`,
        apiSpecInfo['x-api-status'],
      ),
    );
  });
  app.post(
    '/api/v1/validation/generate-report',
    validateConcurrencyLimit(Number(process.env.RAP_LP_MAX_CONCURRENT_REPORTS ?? 4)),
    async (req, res, next): Promise<any> => {
      const locale = res.locals?.locale ?? resolveLocale();
      const t = translator(locale);
      try {
        const data = req.body;
        const context = new RuleExecutionContext(locale);
        const reportHandler = new ExcelReportProcessor();
        let buffer: Buffer;

        const customDiagnostic = new RapLPDiagnostic(context);
        customDiagnostic.setFromPrecomputedReport(data.report);
        const diagnosticReports: DiagnosticReport[] = customDiagnostic.processDiagnosticInformation();

        try {
          buffer = reportHandler.generateReportDocumentBuffer(customDiagnostic);
        } catch (error) {
          console.error(t('api.reportGenerationError'), error);
          return sendProblem(
            res,
            500,
            new ProblemDetailsDTO({
              type: 'https://raplp.digg.se/problems/internal-server-error',
              title: t('api.failedGenerateReportTitle'),
              status: 500,
              detail: t('api.failedGenerateReportDetail'),
              instance: req.originalUrl,
            }),
          );
        }

        res.setHeader('Content-Disposition', 'attachment; filename="avstamningsfil.xlsx"');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
      } catch (e) {
        next(e);
      }
    },
  );
  app.post(
    '/api/v1/validation/validatespec',
    validateConcurrencyLimit(Number(process.env.RAP_LP_MAX_CONCURRENT_VALIDATIONS ?? 4)),
    async (req, res, next) => {
      const locale = res.locals?.locale ?? resolveLocale();
      const t = translator(locale);
      let strict = true;
      try {
        const requestId = crypto.randomUUID();
        const context = new RuleExecutionContext(locale);
        const body: SpecValidationRequestDto = req.body;

        //0.1 Check input
        if (!body.spec) {
          throw new RapLPBaseApiError(
            t('api.invalidRequest'),
            t('api.requiredField', { fields: 'spec' }),
            ERROR_TYPE.BAD_REQUEST,
          );
        }
        //0.2 Check input
        if (typeof body.spec !== 'string') {
          throw new RapLPBaseApiError(
            t('api.invalidRequest'),
            t('api.fieldMustBeBase64', { field: 'spec' }),
            ERROR_TYPE.BAD_REQUEST,
          );
        }
        // 1. Decode input
        const raw = await measure({ requestId, operation: 'Decoding Base64String' }, () =>
          decodeBase64String(body.spec),
        );

        strict = body.strict ?? true;
        const categories = body.categories ?? [];

        // 2. Detect format-preferens
        const prefer = await measure({ requestId, operation: 'detectSpecFormatPreference' }, () =>
          detectSpecFormatPreference(undefined, raw, 'auto'),
        );
        // 3. Parse handling + strict-validate (Structural / Semantic errors)
        const parseResult = await measure({ requestId, operation: 'parseApiSpecInput' }, () =>
          parseApiSpecInput({ raw }, { strict, preferJsonError: prefer }, context),
        );
        // 4. Strict-issues →
        if (parseResult.strictIssues?.length) {
          const sorted = IssueHelper.sortIssues(parseResult.strictIssues);
          const snippet = IssueHelper.formatIssuesAsEditorText(sorted);

          return sendProblem(
            res,
            400,
            new ProblemDetailsDTO({
              type: 'https://raplp.digg.se/problems/semantic-validation',
              title: t('api.ruleValidationFailed'),
              status: 400,
              detail: t('api.semanticValidationDetail'),
              instance: req.originalUrl,

              // Put in kind field to indicate violation
              kind: 'spec-validation',
              format: parseResult.format,
              stage: 'strict',
              //Payload
              issues: sorted,
              snippet,
            }),
          );
        }
        // 5. No strict-errors → run raplp ruleengine
        const parser: IParser<any> = (parseResult.format === 'json'
          ? Parsers.Json
          : Parsers.Yaml) as unknown as IParser<any>;

        const apiSpecDocument = await measure(
          { requestId, operation: 'create Document' },
          () => new Document(parseResult.raw, parser, 'payload.yaml'),
        );
        const ruleCategories = parseRuleCategories(categories);
        const resolvedCategories = resolveRuleCategories(ruleCategories);

        const rules = await measure({ requestId, operation: 'importAndCreateRuleInstances' }, () =>
          importAndCreateRuleInstances(context, resolvedCategories),
        );
        const result = await measure({ requestId, operation: 'processApiSpec' }, () =>
          processApiSpec(context, rules, apiSpecDocument),
        );
        
        if (StatisticsService.isStatisticsEnabled()){
          statisticsService?.recordValidationResult(result, locale);
        }
        
        const violations = result.result.filter((d) => d.severity === 'ERROR' || d.severity === 'WARNING');
        const hasRuleViolations = violations.length > 0;
        if (hasRuleViolations) {
          //Rulevalidation occured in RapLP-ruleengine
          return sendProblem(
            res,
            400,
            new ProblemDetailsDTO({
              type: 'https://raplp.digg.se/problems/rule-validation',
              title: t('api.ruleValidationFailed'),
              status: 400,
              detail: t('api.ruleValidationDetail'),
              instance: req.originalUrl,

              // Put in kind field to indicate violation
              kind: 'rule-validation',
              stage: 'rule-engine',
              format: parseResult.format,
              //Payload
              payload: result,
            }),
          );
        }
        // No rule violation and success response goes here
        return res.status(200).json({
          ok: true,
          stage: 'rule-engine',
          format: parseResult.format,
          //Payload
          payload: result,
        });
      } catch (e) {
        // Hantera SpecParseError här
        logError(e);
        next(
          mapValidationExecutionError(
            e,
            {
              strictEnabled: strict,
            },
            t,
          ),
        );
      }
    },
  );
};
