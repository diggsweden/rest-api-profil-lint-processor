// SPDX-FileCopyrightText: 2026 Digg - Agency for Digital Government
//
// SPDX-License-Identifier: EUPL-1.2

import { execFile } from 'child_process';
import { promisify } from 'util';
import { jest } from '@jest/globals';
import { fileURLToPath } from 'node:url';
import path from 'path';
import fs from 'fs';
import os from 'os';
import https from 'https';
import type { AddressInfo } from 'net';

const execFileP = promisify(execFile);

jest.setTimeout(20000);

const runnerPath = fileURLToPath(new URL('./validateRunner.mjs', import.meta.url));

// Spec files are written to a temp directory in beforeAll, so no fixture files are needed in the repo.
let tmpDir: string;
let validSpec: string;
let brokenSpec: string;
let httpSpec: string;
let nestedHttpSpec: string;
let outsideSpec: string;
// Local https server for refs over https. The runner trusts its self-signed certificate via NODE_EXTRA_CA_CERTS.
let httpsServer: https.Server;
let httpsCaFile: string;
let httpsBrokenPetUrl: string;

const specWithRef = (ref: string) => `openapi: 3.0.3
info:
  title: External refs
  version: 1.0.0
paths:
  /pets:
    get:
      operationId: listPets
      responses:
        '200':
          description: OK
          content:
            application/json:
              schema:
                $ref: '${ref}'
`;

const petSchema = (type: string) => `type: object
properties:
  name:
    type: ${type}
`;

const EXTERNAL_REFS_NOT_ALLOWED = 'Externa $ref-referenser är ej tillåtna';
const SCHEME_NOT_ALLOWED = 'Endast lokala filreferenser och https-referenser är tillåtna';
const HTTP_REF = 'http://127.0.0.1:9/pet.yaml';

/**
 * Runs parseApiSpecInput in a separate node process. The process runs from the repo root,
 * not from the temp directory with the specs, so relative refs must be resolved against the spec file.
 */
async function run(
  input: Record<string, unknown>,
  env: NodeJS.ProcessEnv = process.env,
): Promise<{ ok: boolean; payload: any }> {
  try {
    const { stdout } = await execFileP('node', [runnerPath, JSON.stringify(input)], { timeout: 15000, env });
    return { ok: true, payload: JSON.parse(stdout.trim()) };
  } catch (err: any) {
    // The runner exits with code 2 and writes the error as JSON to stderr
    const stderr = String(err?.stderr ?? '').trim();
    try {
      return { ok: false, payload: JSON.parse(stderr) };
    } catch {
      return { ok: false, payload: { message: stderr || String(err) } };
    }
  }
}

function strictIssues(payload: any): any[] {
  const issues = payload?.result?.strictIssues;
  return Array.isArray(issues) ? issues : [];
}

/** Creates a self-signed certificate for 127.0.0.1 with openssl. */
async function createSelfSignedCert(dir: string): Promise<{ key: string; cert: string }> {
  const key = path.join(dir, 'tls-key.pem');
  const cert = path.join(dir, 'tls-cert.pem');
  await execFileP('openssl', [
    'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1',
    '-subj', '/CN=127.0.0.1', '-addext', 'subjectAltName=IP:127.0.0.1',
    '-keyout', key, '-out', cert,
  ]);
  return { key, cert };
}

function hasEnoent(issues: any[]): boolean {
  return issues.some((i) => /ENOENT|Error opening file/i.test(String(i?.message ?? '')));
}

describe('Integration: external $refs', () => {
  beforeAll(() => {
    if (!fs.existsSync(runnerPath)) throw new Error(`Integration runner saknas: ${runnerPath}`);

    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'raplp-external-refs-'));
    fs.mkdirSync(path.join(tmpDir, 'schemas'));
    fs.writeFileSync(path.join(tmpDir, 'schemas', 'pet.yaml'), petSchema('string'));
    fs.writeFileSync(path.join(tmpDir, 'schemas', 'broken-pet.yaml'), petSchema('strng'));

    validSpec = path.join(tmpDir, 'api.yaml');
    brokenSpec = path.join(tmpDir, 'api-broken.yaml');
    fs.writeFileSync(validSpec, specWithRef('./schemas/pet.yaml'));
    fs.writeFileSync(brokenSpec, specWithRef('./schemas/broken-pet.yaml'));

    // http ref directly in the main file
    httpSpec = path.join(tmpDir, 'api-http.yaml');
    fs.writeFileSync(httpSpec, specWithRef(HTTP_REF));

    // http ref hidden inside an external file
    fs.writeFileSync(
      path.join(tmpDir, 'schemas', 'pet-with-http.yaml'),
      `type: object\nproperties:\n  owner:\n    $ref: '${HTTP_REF}'\n`,
    );
    nestedHttpSpec = path.join(tmpDir, 'api-nested-http.yaml');
    fs.writeFileSync(nestedHttpSpec, specWithRef('./schemas/pet-with-http.yaml'));

    // Spec in a subdirectory with a ref to a sibling directory: api/openapi.yaml -> ../common/broken-pet.yaml
    fs.mkdirSync(path.join(tmpDir, 'api'));
    fs.mkdirSync(path.join(tmpDir, 'common'));
    fs.writeFileSync(path.join(tmpDir, 'common', 'broken-pet.yaml'), petSchema('strng'));
    outsideSpec = path.join(tmpDir, 'api', 'openapi.yaml');
    fs.writeFileSync(outsideSpec, specWithRef('../common/broken-pet.yaml'));
  });

  afterAll(async () => {
    if (httpsServer) await new Promise((resolve) => httpsServer.close(resolve));
    if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('rejects external refs in file input when allowExternalRefs is not set', async () => {
    const { ok, payload } = await run({ filePath: validSpec, strict: true });
    expect(ok).toBe(false);
    expect(payload.message).toContain(EXTERNAL_REFS_NOT_ALLOWED);
  });

  it('rejects external refs in raw input (API mode) even when allowExternalRefs is set', async () => {
    const raw = fs.readFileSync(validSpec, 'utf8');
    const { ok, payload } = await run({ raw, strict: true, allowExternalRefs: true });
    expect(ok).toBe(false);
    expect(payload.message).toContain(EXTERNAL_REFS_NOT_ALLOWED);
  });

  it('resolves relative refs against the spec file in strict mode, not the working directory', async () => {
    const { ok, payload } = await run({ filePath: validSpec, strict: true, allowExternalRefs: true });
    expect(ok).toBe(true);
    expect(hasEnoent(strictIssues(payload))).toBe(false);
    expect(strictIssues(payload)).toEqual([]);
  });

  it('reports structural errors inside an external file in strict mode', async () => {
    // schemas/broken-pet.yaml contains "type: strng"
    const { ok, payload } = await run({ filePath: brokenSpec, strict: true, allowExternalRefs: true });
    expect(ok).toBe(true);
    const issues = strictIssues(payload);
    expect(hasEnoent(issues)).toBe(false);
    expect(issues.length).toBeGreaterThanOrEqual(1);
  });

  it('names the external file and its line for an issue inside an external file', async () => {
    // "type: strng" is on line 4 of schemas/broken-pet.yaml, not of the main spec
    const { payload } = await run({ filePath: brokenSpec, strict: true, allowExternalRefs: true });
    const issue = strictIssues(payload).find((i) => i.path === 'properties.name.type');
    expect(issue).toBeDefined();
    expect(issue.file).toBe(path.join('schemas', 'broken-pet.yaml'));
    expect(issue.line).toBe(4);
  });

  it('leaves out the file for an issue in the main spec', async () => {
    const missingSpec = path.join(tmpDir, 'api-missing.yaml');
    fs.writeFileSync(missingSpec, specWithRef('./schemas/does-not-exist.yaml'));
    const { payload } = await run({ filePath: missingSpec, strict: true, allowExternalRefs: true });
    const issues = strictIssues(payload);
    expect(hasEnoent(issues)).toBe(true);
    expect(issues.every((i) => i.file === undefined)).toBe(true);
  });

  it('names a file outside the spec directory with a relative path', async () => {
    const { ok, payload } = await run({ filePath: outsideSpec, strict: true, allowExternalRefs: true });
    expect(ok).toBe(true);
    const issue = strictIssues(payload).find((i) => i.path === 'properties.name.type');
    expect(issue).toBeDefined();
    expect(issue.file).toBe(path.join('..', 'common', 'broken-pet.yaml'));
    expect(issue.line).toBe(4);
  });

  describe('refs over https', () => {
    beforeAll(async () => {
      const { key, cert } = await createSelfSignedCert(tmpDir);
      httpsCaFile = cert;
      httpsServer = https.createServer(
        { key: fs.readFileSync(key), cert: fs.readFileSync(cert) },
        (req, res) => {
          if (req.url === '/schemas/broken-pet.yaml') {
            res.writeHead(200, { 'Content-Type': 'application/yaml' });
            res.end(petSchema('strng'));
          } else {
            res.writeHead(404);
            res.end();
          }
        },
      );
      await new Promise<void>((resolve) => httpsServer.listen(0, '127.0.0.1', resolve));
      const { port } = httpsServer.address() as AddressInfo;
      httpsBrokenPetUrl = `https://127.0.0.1:${port}/schemas/broken-pet.yaml`;
    });

    it('names the URL as the file for an issue in a schema fetched over https', async () => {
      const httpsSpec = path.join(tmpDir, 'api-https.yaml');
      fs.writeFileSync(httpsSpec, specWithRef(httpsBrokenPetUrl));
      const { ok, payload } = await run(
        { filePath: httpsSpec, strict: true, allowExternalRefs: true },
        { ...process.env, NODE_EXTRA_CA_CERTS: httpsCaFile },
      );
      expect(ok).toBe(true);
      const issue = strictIssues(payload).find((i) => i.path === 'properties.name.type');
      expect(issue).toBeDefined();
      expect(issue.file).toBe(httpsBrokenPetUrl);
      expect(issue.line).toBe(4);
    });
  });

  it('rejects http refs in the main file even when allowExternalRefs is set', async () => {
    const { ok, payload } = await run({ filePath: httpSpec, strict: true, allowExternalRefs: true });
    expect(ok).toBe(false);
    expect(payload.message).toContain(SCHEME_NOT_ALLOWED);
  });

  it('does not resolve http refs inside an external file', async () => {
    const { ok, payload } = await run({ filePath: nestedHttpSpec, strict: true, allowExternalRefs: true });
    expect(ok).toBe(true);
    // The http ref must show up as an unresolvable ref, not be fetched silently
    const issues = strictIssues(payload);
    expect(issues.some((i) => /http/i.test(String(i?.message ?? '')))).toBe(true);
  });
});
