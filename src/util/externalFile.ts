// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import path from 'path';
import { Issue } from './Issue.js';

/**
 * Marks an issue that Spectral found in an external file, so the output can name the file.
 * Only builds a display label: no file is read here.
 */
export function withExternalFile(issue: Issue, sourcePath?: string): Issue {
  if (!sourcePath || !issue.source) return issue;
  // Remote ($ref over https): Spectral keeps the URL as the source, so show it as it is.
  if (/^[a-z][a-z0-9+.-]+:\/\//i.test(issue.source)) {
    return { ...issue, file: issue.source };
  }
  const main = path.resolve(sourcePath);
  const file = path.resolve(issue.source);
  return file === main ? issue : { ...issue, file: path.relative(path.dirname(main), file) };
}
