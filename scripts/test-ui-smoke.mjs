import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
// Playwright is installed only in the isolated UI-smoke workflow, not shipped with the app.
// eslint-disable-next-line import/no-unresolved
import { chromium } from 'playwright';
// eslint-disable-next-line import/no-unresolved
import AxeBuilder from '@axe-core/playwright';

const root = resolve(process.cwd(), 'dist/web');
const output = resolve(process.cwd(), 'artifacts/ui-smoke');
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.ico': 'image/x-icon',
};

assert.ok(existsSync(join(root, 'index.html')), 'Expo web export must contain dist/web/index.html');
mkdirSync(output, { recursive: true });

function resolveExportedFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname.split('?')[0]);
  } catch {
    return null;
  }

  const relative = decoded.replace(/^\/+/, '');
  const base = resolve(root, relative);
  if (base !== root && !base.startsWith(root + sep)) return null;

  const candidates = extname(base)
    ? [base]
    : [base + '.html', join(base, 'index.html')];

  for (const candidate of candidates) {
    if (candidate.startsWith(root + sep) && existsSync(candidate) && statSync(candidate).isFile()) {
      return candidate;
    }
  }

  return join(root, 'index.html');
}

const server = createServer((request, response) => {
  const file = resolveExportedFile(request.url ?? '/');
  if (!file || !existsSync(file)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }

  response.writeHead(200, {
    'Content-Type': contentTypes[extname(file).toLowerCase()] ?? 'application/octet-stream',
    'Cache-Control': 'no-store',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'require-corp',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-Content-Type-Options': 'nosniff',
  });
  createReadStream(file).pipe(response);
});

function listen(target) {
  return new Promise((resolveListen, reject) => {
    target.once('error', reject);
    target.listen(0, '127.0.0.1', () => {
      target.removeListener('error', reject);
      resolveListen(target.address());
    });
  });
}

function close(target) {
  return new Promise((resolveClose, reject) => {
    target.close((error) => error ? reject(error) : resolveClose());
  });
}

async function assertAccessible(page, label) {
  // These learner screens contain no embedded frames; legacy mode avoids Axe's helper-page
  // requirement while applying the same WCAG rules to the active document.
  const results = await new AxeBuilder({ page })
    .setLegacyMode(true)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const details = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => ({ target: node.target, summary: node.failureSummary })),
  }));
  assert.equal(details.length, 0, label + ' accessibility violations: ' + JSON.stringify(details));
}

async function assertNoHorizontalOverflow(page, label) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));
  assert.ok(
    dimensions.document <= dimensions.viewport + 1 && dimensions.body <= dimensions.viewport + 1,
    label + ' overflows horizontally: ' + JSON.stringify(dimensions),
  );
}

async function captureWelcome(browser, baseUrl, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(baseUrl + '/welcome', { waitUntil: 'networkidle', timeout: 45000 });
  await page.getByText('Build confidence, one conversation at a time.').waitFor({ timeout: 15000 });
  await assertNoHorizontalOverflow(page, 'Welcome at ' + width + 'px');
  await assertAccessible(page, 'Welcome at ' + width + 'px');

  const howItWorks = page.getByRole('button', { name: 'How SpeakBuddy works' });
  await howItWorks.waitFor();
  await howItWorks.click();
  await page.getByText('A simple start', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Hide how it works' }).waitFor();
  await assertNoHorizontalOverflow(page, 'Expanded Welcome at ' + width + 'px');
  await assertAccessible(page, 'Expanded Welcome at ' + width + 'px');

  await page.screenshot({
    path: join(output, 'welcome-' + width + 'x' + height + '.png'),
    fullPage: true,
    animations: 'disabled',
  });
  assert.deepEqual(pageErrors, [], 'Welcome page runtime errors: ' + pageErrors.join('; '));
  await context.close();
}

async function testPrivacyJourney(browser, baseUrl, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(baseUrl + '/welcome', { waitUntil: 'networkidle', timeout: 45000 });
  await page.getByRole('button', { name: 'Get started' }).click();
  await page.getByText('Your data, explained.').waitFor({ timeout: 15000 });
  await assertNoHorizontalOverflow(page, 'Privacy notice at ' + width + 'px');

  const review = page.getByRole('button', { name: 'Review privacy details' });
  await review.waitFor();
  await review.click();
  await page.getByText('What this means in practice', { exact: true }).waitFor();
  await assertNoHorizontalOverflow(page, 'Expanded privacy notice at ' + width + 'px');
  await assertAccessible(page, 'Expanded privacy notice at ' + width + 'px');
  await page.screenshot({
    path: join(output, 'privacy-' + width + 'x' + height + '.png'),
    fullPage: true,
    animations: 'disabled',
  });

  await page.getByRole('button', { name: 'Continue to questions' }).waitFor();
  assert.deepEqual(pageErrors, [], 'Privacy journey runtime errors: ' + pageErrors.join('; '));
  await context.close();
}

async function main() {
  const address = await listen(server);
  const baseUrl = 'http://127.0.0.1:' + address.port;
  const browser = await chromium.launch({ headless: true });
  try {
    await captureWelcome(browser, baseUrl, 360, 800);
    await captureWelcome(browser, baseUrl, 768, 1024);
    await captureWelcome(browser, baseUrl, 1280, 900);
    await testPrivacyJourney(browser, baseUrl, 390, 844);
    await testPrivacyJourney(browser, baseUrl, 1280, 900);
    console.log('UI smoke passed: DB-independent Welcome/Privacy journeys, axe WCAG 2.2 AA scans, accessible controls and responsive overflow checks.');
    console.log('Screenshots: ' + output);
  } finally {
    await browser.close();
    await close(server);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
