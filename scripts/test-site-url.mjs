import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../lib/site-url.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const load = new Function('exports', 'require', 'process', outputText);

function resolveOrigin(env) {
  const exports = {};
  load(exports, (name) => {
    assert.equal(name, 'server-only');
    return {};
  }, { env });
  return exports.getSiteUrl().origin;
}

const vercelUrls = {
  VERCEL_PROJECT_PRODUCTION_URL: 'askio.quest',
  NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL: 'askio.quest',
  VERCEL_URL: 'askio-example.vercel.app',
  VERCEL_BRANCH_URL: 'askio-git-fix-example.vercel.app',
};

test('production keeps its configured site or the project production domain', () => {
  const env = { ...vercelUrls, VERCEL_ENV: 'production' };
  assert.equal(resolveOrigin({ ...env, SITE_URL: ' https://askio.quest/about?test=1 ' }), 'https://askio.quest');
  assert.equal(resolveOrigin({ ...env, NEXT_PUBLIC_SITE_URL: 'www.askio.quest' }), 'https://www.askio.quest');
  assert.equal(resolveOrigin(env), 'https://askio.quest');
});

test('preview defaults to the deployment URL even when production domains are set', () => {
  const env = { ...vercelUrls, VERCEL_ENV: 'preview', NEXT_PUBLIC_SITE_URL: 'https://askio.quest' };
  assert.equal(resolveOrigin(env), 'https://askio-example.vercel.app');
  assert.equal(resolveOrigin({ ...env, SITE_URL: 'https://staging.example.test/path#tab' }), 'https://staging.example.test');
});

test('preview rejects unusable explicit URLs and falls back to the branch URL or localhost', () => {
  const env = { ...vercelUrls, VERCEL_ENV: 'preview' };
  for (const value of [' ', 'ftp://example.test', 'javascript:alert(1)', 'https://user@example.test', '//example.test']) {
    assert.equal(resolveOrigin({ ...env, SITE_URL: value }), 'https://askio-example.vercel.app', value);
  }
  assert.equal(resolveOrigin({ ...env, VERCEL_URL: 'https://not a URL' }), 'https://askio-git-fix-example.vercel.app');
  assert.equal(resolveOrigin({ ...env, VERCEL_URL: undefined, VERCEL_BRANCH_URL: undefined }), 'http://localhost:3000');
});

test('development defaults to localhost and still accepts explicit local origins', () => {
  const env = { ...vercelUrls, VERCEL_ENV: 'development' };
  assert.equal(resolveOrigin({}), 'http://localhost:3000');
  assert.equal(resolveOrigin(env), 'http://localhost:3000');
  assert.equal(resolveOrigin({ ...env, NEXT_PUBLIC_SITE_URL: 'localhost:3001/?test=1' }), 'http://localhost:3001');
  assert.equal(resolveOrigin({ ...env, SITE_URL: '[::1]:3002' }), 'http://[::1]:3002');
});
