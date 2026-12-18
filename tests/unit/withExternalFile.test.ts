// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import path from 'path';
import { Issue } from '../../src/util/Issue.js';
import { withExternalFile } from '../../src/util/externalFile.js';

const specDir = path.resolve('/specs/api');
const mainSpec = path.join(specDir, 'openapi.yaml');

const issue = (source?: string): Issue => ({
  type: 'Structural',
  path: 'properties.name.type',
  message: 'must be equal to one of the allowed values',
  line: 4,
  source,
});

describe('withExternalFile', () => {
  it('leaves the issue unchanged when there is no source path (API mode)', () => {
    const input = issue(path.join(specDir, 'schemas', 'pet.yaml'));
    expect(withExternalFile(input, undefined)).toBe(input);
  });

  it('leaves the issue unchanged when Spectral gives no source', () => {
    const input = issue(undefined);
    expect(withExternalFile(input, mainSpec)).toBe(input);
  });

  it('leaves out the file for an issue in the main spec', () => {
    const input = issue(mainSpec);
    expect(withExternalFile(input, mainSpec).file).toBeUndefined();
  });

  it('treats a relative main spec path as the same file as its absolute source', () => {
    const relativeMain = path.relative(process.cwd(), mainSpec);
    expect(withExternalFile(issue(mainSpec), relativeMain).file).toBeUndefined();
  });

  it('names a file in a subdirectory relative to the spec', () => {
    const result = withExternalFile(issue(path.join(specDir, 'schemas', 'pet.yaml')), mainSpec);
    expect(result.file).toBe(path.join('schemas', 'pet.yaml'));
  });

  it('names a file outside the spec directory with a relative path (display only)', () => {
    const result = withExternalFile(issue(path.resolve('/specs/common/error.yaml')), mainSpec);
    expect(result.file).toBe(path.join('..', 'common', 'error.yaml'));
  });

  it('shows an https source as the URL, not as a mangled local path', () => {
    const url = 'https://example.org/schemas/pet.yaml';
    const result = withExternalFile(issue(url), mainSpec);
    expect(result.file).toBe(url);
  });

  it('keeps all other fields of the issue', () => {
    const input = issue(path.join(specDir, 'schemas', 'pet.yaml'));
    const result = withExternalFile(input, mainSpec);
    expect(result).toEqual({ ...input, file: path.join('schemas', 'pet.yaml') });
    expect(input.file).toBeUndefined(); // the input is not mutated
  });
});
