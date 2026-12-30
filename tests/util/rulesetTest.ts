// SPDX-FileCopyrightText: 2025 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

'use strict';
/**
 * Usage: Import the ruleClasses that should be loaded in able to run testcases
 */
import * as UfnRules from '../../src/rulesets/UfnRules.js';
import * as SakRules from '../../src/rulesets/SakRules.js';
import * as SpaRules from '../../src/rulesets/SpaRules.js';
import * as VerRules from '../../src/rulesets/VerRules.js';
import * as FnsRules from '../../src/rulesets/FnsRules.js';
import * as ArqRules from '../../src/rulesets/ArqRules.js';
import * as DokRules from '../../src/rulesets/DokRules.js';
import * as AmeRules from '../../src/rulesets/AmeRules.js';
import * as ForRules from '../../src/rulesets/ForRules.js';
import * as DotRules from '../../src/rulesets/DotRules.js';
import * as FelRules from '../../src/rulesets/FelRules.js';
import * as ResRules from '../../src/rulesets/ResRules.js';
import * as MogRules from '../../src/rulesets/MogRules.js';
import * as HypRules from '../../src/rulesets/HypRules.js';

import { RuleExecutionContext } from '../../src/util/RuleExecutionContext.js';

const ruleInstances: Record<string, any> = {};

/**
 * Define each rule class to create instance of
 */
const ruleTypes = [
  ForRules.For02,
  AmeRules.Ame01,
  AmeRules.Ame02,
  AmeRules.Ame07,
  AmeRules.Ame05,
  AmeRules.Ame04,
  ArqRules.Arq01,
  ArqRules.Arq03,
  ArqRules.Arq05ComplexStructure,
  ArqRules.Arq05NestedStructure,
  ArqRules.Arq05StringBinary,
  UfnRules.Ufn01,
  UfnRules.Ufn02,
  UfnRules.Ufn05Servers,
  UfnRules.Ufn05paths,
  UfnRules.Ufn07,
  UfnRules.Ufn08,
  UfnRules.Ufn09Path,
  UfnRules.Ufn09Server,
  UfnRules.Ufn09InPathParameters,
  SakRules.Sak01,
  SakRules.Sak09,
  SakRules.Sak10,
  SakRules.Sak11,
  SakRules.Sak15,
  SakRules.Sak16,
  SakRules.Sak18,
  SakRules.Sak24,
  SakRules.Sak29,
  SpaRules.Spa02,
  SpaRules.Spa04,
  SpaRules.Spa07,
  VerRules.Ver05,
  VerRules.Ver06,
  FnsRules.Fns01,
  FnsRules.Fns03,
  FnsRules.Fns05,
  FnsRules.Fns09,
  FnsRules.Fns07,
  FnsRules.Fns06,
  DokRules.Dok20,
  DokRules.Dok06,
  DokRules.Dok07,
  DokRules.Dok08,
  DokRules.Dok09,
  FelRules.Fel01,
  FelRules.Fel02,
  FnsRules.Fns08,
  DotRules.Dot02,
  DokRules.Dok15Get,
  DokRules.Dok15ReqBody,
  DotRules.Dot04,
  DokRules.Dok19,
  DokRules.Dok21,
  DokRules.Dok01,
  DokRules.Dok11,
  DokRules.Dok17,
  DokRules.Dok03Info,
  DokRules.Dok03ContactName,
  DokRules.Dok03ContactEmail,
  DokRules.Dok03ContactUrl,
  DokRules.Dok03Contact,
  DokRules.Dok03License,
  DokRules.Dok03LicenseName,
  DokRules.Dok03LicenseUrl,
  ResRules.Res02,
  ResRules.Res06,
  MogRules.Mog01,
  MogRules.Mog02,
  HypRules.Hyp12,
  HypRules.Hyp15,
  HypRules.Hyp17,
];
const context = new RuleExecutionContext('sv');
ruleTypes.forEach((RuleClass) => {
  const instance = new RuleClass(context);
  ruleInstances[RuleClass.name] = instance;
});

export default {
  // Usage outside
  rules: ruleInstances,
};
