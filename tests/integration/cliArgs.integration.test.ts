// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const distApp = path.resolve('dist/app.js');
const apiSpec = path.resolve('tests/testdata/dok-api.yaml');

describe('CLI invalid arguments', () => {
  let cwd: string;

  beforeEach(() => {
    cwd = mkdtempSync(path.join(tmpdir(), 'raplp-args-'));
  });

  afterEach(() => {
    rmSync(cwd, { recursive: true, force: true });
  });

  function run(args: string[]) {
    const { status, stdout, stderr } = spawnSync(process.execPath, [distApp, ...args], {
      cwd,
      encoding: 'utf8',
      env: { ...process.env, RAP_LP_LANG: 'sv' },
    });
    return { status, stdout, stderr };
  }

  it.each([
    [['-f', apiSpec, '-d'], '-d/--logDiagnostic kräver en sökväg till diagnostikfilen'],
    [['-f', apiSpec, '-l'], '-l/--logError kräver en sökväg till loggfilen'],
    [['-f', apiSpec, '-c'], '-c/--categories kräver en eller flera regelkategorier'],
    [['-f', apiSpec, '--junit'], '--junit kräver en sökväg till rapportfilen'],
    [
      ['-f', apiSpec, '--urlValidationConfigFile'],
      '--urlValidationConfigFile kräver en sökväg till konfigurationsfilen',
    ],
    [['-f'], '-f/--file kräver en sökväg till API-specifikationen'],
    [['-f', apiSpec, '-a'], '--append kan bara användas tillsammans med --logError.'],
  ])('%j avslutas med exitkod 2', (args, message) => {
    const result = run(args);

    expect(result.status).toBe(2);
    expect(result.stderr).toContain(message);
    expect(result.stderr).toContain('Kör med --help för att se tillgängliga alternativ.');
    expect(result.stdout).toBe('');
  });

  it('listar giltiga kategorier för en okänd kategori', () => {
    const result = run(['-f', apiSpec, '-c', 'Nope']);

    expect(result.status).toBe(2);
    expect(result.stderr).toContain('Ogiltig regelkategori för --categories: "Nope".');
    expect(result.stderr).toContain('DokRules');
    expect(result.stdout).toBe('');
  });

  it('skriver felmeddelandet på valt språk', () => {
    const result = run(['-f', apiSpec, '-d', '--lang', 'en']);

    expect(result.status).toBe(2);
    expect(result.stderr).toContain('-d/--logDiagnostic requires a path to the diagnostics file');
    expect(result.stderr).toContain('Run with --help to see available options.');
  });

  it('skriver ingen fil när ett argument är ogiltigt', () => {
    const result = run(['-f', apiSpec, '-d', '-l', 'raplp.log']);

    expect(result.status).toBe(2);
    expect(existsSync(path.join(cwd, 'raplp.log'))).toBe(false);
  });

  it('godtar --append tillsammans med --logError', () => {
    const result = run(['-f', apiSpec, '-c', 'DokRules', '-l', 'raplp.log', '-a']);

    expect(result.status).toBe(0);
    expect(existsSync(path.join(cwd, 'raplp.log'))).toBe(true);
  });
});
