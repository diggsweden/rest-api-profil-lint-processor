// SPDX-FileCopyrightText: 2025 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import { RuleCategoryError } from './RapLPBaseApiErrorHandling.js';
import { RuleExecutionContext } from './RuleExecutionContext.js';
import { RuleModuleName } from '../rulesets/util/ruleModules.js';
import { translator } from '../i18n.js';

/**
 *  Add other rule modules when applying new rules to RAP-LP
 *  Modules are loaded as default ones when no explicit category is choosed from the command line
 */
const ruleModules = [
  'UfnRules',
  'SakRules',
  'SpaRules',
  'VerRules',
  'FnsRules',
  'ArqRules',
  'DokRules',
  'AmeRules',
  'ForRules',
  'DotRules',
  'FelRules',
  'ResRules',
  'MogRules',
  'HypRules',
];
/**
 *
 * @param ruleCategories
 * @returns
 */
export function getRuleModules() {
  return ruleModules;
}
/**
 *
 * @param ruleCategories Defined category (optional)
 * @returns Promise object with enabled rules in RAP-LP to run
 */
export async function importAndCreateRuleInstances(
  context: RuleExecutionContext,
  ruleCategories: RuleModuleName[],
): Promise<{ rules: Record<string, any>; instanceCategoryMap: Map<string, any> }> {
  const ruleInstances: Record<string, any> = {}; // store instances of rule classes
  const ruleTypes: any[] = []; // array to store rule classes.
  const instanceCategoryMap: Map<string, any> = new Map();
  const t = translator(context.locale);

  /**
   *
   * @param category Defined category as an parameter
   * @returns Promise - resolve to exported content of the specified module.
   */
  async function importRuleModule(category: string): Promise<any> {
    try {
      // import the module based on the provided category
      const ruleModule = await import(`../rulesets/${category}.js`);
      //Extract values (exports) from imported ruleModule in RAP-LP
      const values = Object.values(ruleModule);
      if (values.length > 0) {
        return values as any;
      } else {
        //No exports from loaded ruleModule is found for the category
        throw new Error(t('ruleLoader.noExportedTypes', { category }));
      }
    } catch (error: any) {
      //Saftey check in case of error when loading module[s]
      throw new Error(
        t('ruleLoader.importError', {
          category,
          error: error.message,
        }),
      );
    }
  }
  /**
   *
   * @param categories Defined categoeries to be loaded
   */
  async function importRulesByCategory(categories: string[]) {
    for (const category of categories) {
      const ruleClasses = await importRuleModule(category);
      if (ruleClasses) {
        for (const ruleClass of ruleClasses) {
          if (ruleClass instanceof Function) {
            // Check to see if has constructor function
            ruleTypes.push(ruleClass); // Push the imported ruleClass in RAP-LP to array of ruleTypes
            //Store ruletype for each instance
          }
        }
      }
    }
  }
  async function importAllRules() {
    await importRulesByCategory(ruleModules);
  }
  /**
   * Load modules
   */
  try {
    if (ruleCategories && ruleCategories.length > 0) {
      await importRulesByCategory(ruleCategories);
    } else {
      await importAllRules();
    }
  } catch (e) {
    if (e instanceof Error) {
      throw new RuleCategoryError(e.message);
    }
    throw e;
  }
  /**
   * Loop entries of instanceCategory map
   */

  // Create instances of rule classes in RAP-LP
  ruleTypes.forEach((RuleClass) => {
    try {
      const instance = new RuleClass(context);
      ruleInstances[RuleClass.name] = instance;
      instanceCategoryMap.set(RuleClass.name, RuleClass); // Do we have name of ruleClass ?
    } catch (error: any) {
      console.error(
        t('ruleLoader.instanceCreationError', {
          ruleClass: RuleClass.name,
          error: error.message,
        }),
      );
    }
  });
  return { rules: ruleInstances, instanceCategoryMap };
}
