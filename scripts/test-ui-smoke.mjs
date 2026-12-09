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

async function waitForActiveModalDialog(page) {
  await page.locator('[role="dialog"][aria-modal="true"]').last().waitFor({ state: 'visible' });
  await page.waitForFunction(
    () => document.querySelectorAll('[aria-modal="true"]:not([role="dialog"])').length === 0,
    undefined,
    { timeout: 10000 },
  );
}


async function assertModalKeyboardLoop(page, label) {
  const dialog = page.locator('[role="dialog"][aria-modal="true"]').last();
  await dialog.waitFor({ state: 'visible' });
  assert.equal(await dialog.getAttribute('aria-modal'), 'true', label + ' must be announced as modal');
  assert.ok((await dialog.getAttribute('aria-label'))?.trim(), label + ' must expose an accessible name');
  const selector = 'button:not([disabled]), [role="button"]:not([aria-disabled="true"]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const count = await dialog.locator(selector).count();
  assert.ok(count >= 2, label + ' should expose at least two keyboard-operable controls');

  const isFocused = async (index) => dialog.evaluate((element, args) => {
    const items = Array.from(element.querySelectorAll(args.selector));
    return document.activeElement === items[args.index];
  }, { selector, index });

  assert.equal(await isFocused(0), true, label + ' should move initial focus to the first dialog action');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await isFocused(count - 1), true, label + ' should wrap Shift+Tab to the last action');
  await page.keyboard.press('Tab');
  assert.equal(await isFocused(0), true, label + ' should wrap Tab to the first action');
  await page.keyboard.press('Tab');
  const focusStyle = await page.evaluate(() => {
    const style = getComputedStyle(document.activeElement);
    return { width: Number.parseFloat(style.outlineWidth), style: style.outlineStyle };
  });
  assert.ok(
    focusStyle.width >= 2 && focusStyle.style !== 'none',
    label + ' should show a visible keyboard focus ring: ' + JSON.stringify(focusStyle),
  );
  await page.keyboard.press('Shift+Tab');
  assert.equal(await isFocused(0), true, label + ' should return to the first action');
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

async function assertAppearanceSurface(page, mode, label) {
  const background = mode === 'dark' ? 'rgb(10, 12, 18)' : 'rgb(247, 244, 238)';
  const available = await page.evaluate((expected) => (
    Array.from(document.querySelectorAll('div')).some((element) => (
      getComputedStyle(element).backgroundColor === expected
    ))
  ), background);
  assert.equal(
    available,
    true,
    label + ' did not apply the ' + mode + ' theme surface (' + background + ')',
  );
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

async function testFirstLaunchAndLearnerRoutes(browser, baseUrl) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const pageErrors = [];
  const browserErrors = [];
  const routeTrace = [];
  page.on('framenavigated', (frame) => {
    if (frame === page.mainFrame()) routeTrace.push(frame.url());
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') browserErrors.push(message.text());
  });

  const question = async (title) => {
    try {
      await page.getByText(title, { exact: true }).waitFor({ timeout: 20000 });
    } catch (error) {
      const body = await page.locator('body').innerText().catch(() => 'Unable to read page text');
      await page.screenshot({
        path: join(output, 'learner-onboarding-failure.png'),
        fullPage: true,
        animations: 'disabled',
      });
      throw new Error(
        'Expected onboarding question "' + title + '". Visible page text: ' + body +
        '\nCurrent URL: ' + page.url() +
        '\nRoute trace: ' + routeTrace.join(' -> ') +
        '\nPage errors: ' + pageErrors.join(' | ') +
        '\nBrowser console errors: ' + browserErrors.join(' | ') +
        '\nOriginal error: ' + String(error),
      );
    }
  };
  const choose = async (name) => {
    await page.getByRole('radio', { name, exact: true }).click();
  };
  const continueButton = () => page.getByRole('button', { name: 'Continue', exact: true });

  try {
    const directRouteContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const directRoutePage = await directRouteContext.newPage();
    const directRouteErrors = [];
    directRoutePage.on('pageerror', (error) => directRouteErrors.push(error.message));
    await directRoutePage.goto(baseUrl + '/onboarding?noticeSeen=1', { waitUntil: 'networkidle', timeout: 45000 });
    const directRouteText = await directRoutePage.locator('body').innerText();
    console.log('Direct onboarding route check: ' + JSON.stringify({
      url: directRoutePage.url(),
      visibleText: directRouteText.slice(0, 500),
      errors: directRouteErrors,
    }));
    await directRouteContext.close();

    await page.goto(baseUrl + '/welcome', { waitUntil: 'networkidle', timeout: 45000 });
    await page.getByRole('button', { name: 'Get started' }).click();
    await page.waitForURL('**/privacy', { timeout: 10000 });
    await page.getByText('Your data, explained.', { exact: true }).waitFor({ timeout: 15000 });
    await page.screenshot({
      path: join(output, 'learner-privacy-before-onboarding.png'),
      fullPage: true,
      animations: 'disabled',
    });
    await page.getByRole('button', { name: 'Continue to questions' }).click();
    await page.waitForURL('**/onboarding?noticeSeen=1', { timeout: 10000 });

    await question('What do you want to speak English for?');
    await choose('Speak confidently in everyday situations');
    await continueButton().click();

    await question('When would you like to work towards this goal?');
    await choose('Within three months');
    await continueButton().click();

    await question('How much time can you practise most days?');
    await choose('10 minutes a day');
    await continueButton().click();

    await question('Which language are you most comfortable using?');
    await choose('Hindi · हिन्दी');
    await continueButton().click();

    await question('How comfortable do you feel speaking English today?');
    await choose('I can speak simple sentences');
    await page.getByRole('button', { name: 'Save my answers' }).click();

    await page.getByRole('button', { name: 'Continue without speaking check' }).waitFor({ timeout: 20000 });
    await page.getByRole('button', { name: 'Continue without speaking check' }).click();
    await page.getByText('A little English, every day.', { exact: true }).waitFor({ timeout: 20000 });

    await assertNoHorizontalOverflow(page, 'Learn tab at 390px');
    await assertAccessible(page, 'Learn tab at 390px');
    await page.screenshot({
      path: join(output, 'learner-learn-390x844.png'),
      fullPage: true,
      animations: 'disabled',
    });

    // Capture and exercise the new integrated Language Worlds vertical slice.
    const languageWorldPreview = page.getByTestId('language-world-preview');
    await languageWorldPreview.scrollIntoViewIfNeeded();
    await page.getByRole('heading', { name: 'Learn through real-life worlds', exact: true }).waitFor();
    await page.getByRole('heading', { name: 'Everyday English', exact: true }).waitFor();
    await page.getByText('FOUR PARTS OF EVERY MISSION', { exact: true }).waitFor();
    await page.getByText('name · from · study · enjoy', { exact: true }).waitFor();
    await assertNoHorizontalOverflow(page, 'Language World preview at 390px');
    await assertAccessible(page, 'Language World preview at 390px');
    await languageWorldPreview.screenshot({
      path: join(output, 'language-world-everyday-english-390x844.png'),
      animations: 'disabled',
    });

    await page.getByRole('button', { name: 'Explore first mission', exact: true }).click();
    await page.getByRole('heading', { name: 'Meet someone new', exact: true }).waitFor({ timeout: 15000 });
    await page.getByRole('heading', { name: 'Your learning loop', exact: true }).waitFor();
    await assertNoHorizontalOverflow(page, 'Language World mission hub at 390px');
    await assertAccessible(page, 'Language World mission hub at 390px');
    await page.screenshot({
      path: join(output, 'language-world-mission-meet-someone-new-390x844.png'),
      fullPage: true,
      animations: 'disabled',
    });

    await page.getByRole('button', { name: 'Open Words in context', exact: true }).click();
    await page.getByRole('heading', { name: 'Words you can use here.', exact: true }).waitFor();
    await assertNoHorizontalOverflow(page, 'Mission vocabulary at 390px');
    await assertAccessible(page, 'Mission vocabulary at 390px');
    await page.screenshot({ path: join(output, 'language-mission-words-390x844.png'), fullPage: true, animations: 'disabled' });
    await page.getByRole('button', { name: 'Open the word name', exact: true }).click();
    await page.getByRole('heading', { name: 'name', exact: true }).first().waitFor();
    await page.getByRole('button', { name: 'See the grammar pattern using this word', exact: true }).click();
    await page.getByRole('heading', { name: 'Introduce your name', exact: true }).waitFor();
    await page.getByRole('radio', { name: 'is', exact: true }).click();
    await page.getByRole('button', { name: 'Check sentence', exact: true }).click();
    await page.getByText('That sentence works in this situation.', { exact: true }).waitFor();
    await assertNoHorizontalOverflow(page, 'Contextual grammar at 390px');
    await assertAccessible(page, 'Contextual grammar at 390px');
    await page.screenshot({ path: join(output, 'language-mission-grammar-390x844.png'), fullPage: true, animations: 'disabled' });
    await page.getByRole('button', { name: 'Use it with the mission words', exact: true }).click();
    await page.getByRole('button', { name: 'Back to mission', exact: true }).click();
    await page.getByRole('button', { name: 'Open Natural phrases', exact: true }).click();
    await page.getByRole('heading', { name: 'Say it naturally.', exact: true }).waitFor();
    await assertAccessible(page, 'Mission phrases at 390px');
    await page.screenshot({ path: join(output, 'language-mission-phrases-390x844.png'), fullPage: true, animations: 'disabled' });
    await page.getByRole('button', { name: 'Back to mission', exact: true }).click();
    await page.getByRole('button', { name: 'Open Guided sentence practice', exact: true }).click();
    await page.getByRole('heading', { name: 'Build a sentence of your own.', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Use sentence starter My name is…', exact: true }).click();
    await page.getByRole('button', { name: 'Check for mission words', exact: true }).click();
    await page.getByText('You used mission vocabulary.', { exact: true }).waitFor();
    await assertNoHorizontalOverflow(page, 'Guided sentence practice at 390px');
    await assertAccessible(page, 'Guided sentence practice at 390px');
    await page.screenshot({ path: join(output, 'language-mission-guided-practice-390x844.png'), fullPage: true, animations: 'disabled' });

    await page.getByRole('button', { name: 'Back to mission', exact: true }).click();
    await page.getByRole('button', { name: 'Open Recall the words', exact: true }).click();
    await page.getByRole('heading', { name: 'Bring the word back.', exact: true }).waitFor();
    await page.getByRole('textbox', { name: 'Type your recalled vocabulary word' }).fill('name');
    await page.getByRole('button', { name: 'Check recalled word', exact: true }).click();
    await page.getByText('You recalled the target word.', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Next word', exact: true }).click();
    await page.getByRole('heading', { name: 'Used to show the place or origin where a person comes from.', exact: true }).waitFor();
    await assertNoHorizontalOverflow(page, 'Mission vocabulary retrieval at 390px');
    await assertAccessible(page, 'Mission vocabulary retrieval at 390px');
    await page.screenshot({ path: join(output, 'language-mission-retrieval-390x844.png'), fullPage: true, animations: 'disabled' });

    await page.getByRole('button', { name: 'Back to mission', exact: true }).click();
    await page.getByRole('button', { name: 'Open Speak the mission', exact: true }).click();
    await page.getByRole('heading', { name: 'Make it your conversation.', exact: true }).waitFor();
    await assertNoHorizontalOverflow(page, 'Mission speaking brief at 390px');
    await assertAccessible(page, 'Mission speaking brief at 390px');
    await page.screenshot({ path: join(output, 'language-mission-speaking-390x844.png'), fullPage: true, animations: 'disabled' });

    await page.goto(baseUrl + '/language', { waitUntil: 'networkidle', timeout: 45000 });
    await page.getByRole('button', { name: 'Back to Learn', exact: true }).click();
    await page.getByText('A little English, every day.', { exact: true }).waitFor({ timeout: 15000 });

    const tabs = [
      { label: 'Practice and speaking', title: 'Practice with purpose.', file: 'practice' },
      { label: 'Vocabulary and review', title: 'Words that power real conversations.', file: 'words' },
      { label: 'Learning progress', title: 'Progress that means something.', file: 'progress' },
      { label: 'Profile and settings', title: 'Me', file: 'me' },
    ];

    for (const tab of tabs) {
      await page.locator('[aria-label="' + tab.label + '"]').click();
      await page.getByRole('heading', { name: tab.title, exact: true }).waitFor({ timeout: 15000 });
      await assertNoHorizontalOverflow(page, tab.file + ' tab at 390px');
      await assertAccessible(page, tab.file + ' tab at 390px');
      await page.screenshot({
        path: join(output, 'learner-' + tab.file + '-390x844.png'),
        fullPage: true,
        animations: 'disabled',
      });
    }

    await page.getByRole('button', { name: 'View full profile' }).click();
    await page.getByText('Your learning preferences.', { exact: true }).waitFor();
    await page.getByText('Speak confidently in everyday situations', { exact: true }).last().waitFor();

    await page.getByRole('button', { name: 'Edit learning preferences' }).click();
    await page.getByRole('heading', { name: 'What do you want to speak English for?', exact: true }).waitFor({ timeout: 10000 });
    const goalRadios = page.getByRole('radio');
    assert.ok(await goalRadios.count() >= 3, 'profile goal editor should expose the available radio choices');
    assert.equal(await page.getByRole('radio', { checked: true }).count(), 1, 'exactly one saved profile goal should be checked');
    for (const radio of await goalRadios.all()) {
      assert.ok(['true', 'false'].includes(await radio.getAttribute('aria-checked')), 'each profile choice must expose aria-checked');
    }
    await page.getByRole('radio', { name: 'Prepare for interviews and job opportunities', exact: true }).click();
    assert.equal(await page.getByRole('radio', { checked: true }).count(), 1, 'profile goal selection must remain mutually exclusive');
    for (let step = 0; step < 4; step += 1) {
      await continueButton().click();
    }
    await page.getByRole('button', { name: 'Save preferences' }).click();
    await page.getByText('Prepare for interviews and job opportunities', { exact: true }).last().waitFor({ timeout: 20000 });

    // First verify the normal in-app return to Me before introducing a hard reload.
    await page.getByRole('button', { name: 'Back to Me' }).click();
    await page.getByRole('heading', { name: 'Me', exact: true }).waitFor({ timeout: 15000 });
    await page.getByRole('button', { name: 'View full profile' }).click();
    await page.getByText('Your learning preferences.', { exact: true }).waitFor();

    // Verify the saved profile survives a full app reload, not only an in-memory route transition.
    await page.reload({ waitUntil: 'networkidle', timeout: 45000 });
    await page.getByRole('heading', { name: 'Your learning preferences.', exact: true }).waitFor({ timeout: 20000 });
    await page.getByText('Prepare for interviews and job opportunities', { exact: true }).last().waitFor({ timeout: 20000 });

    // A hard reload reinitializes Expo Router, so re-enter the Me tab before checking
    // profile editing and subsequent Back navigation through the normal app stack.
    await page.goto(baseUrl + '/me', { waitUntil: 'networkidle', timeout: 45000 });
    await page.getByRole('heading', { name: 'Me', exact: true }).waitFor({ timeout: 15000 });
    await page.getByRole('button', { name: 'View full profile' }).click();
    await page.getByText('Your learning preferences.', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Edit learning preferences' }).click();
    await page.getByRole('radio', { name: 'Improve communication at work', exact: true }).click();
    await page.goBack();
    await page.getByRole('heading', { name: 'Discard profile changes?', exact: true }).waitFor({ timeout: 10000 });
    await page.getByRole('button', { name: 'Continue editing', exact: true }).click();
    await page.getByRole('heading', { name: 'What do you want to speak English for?', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Cancel editing preferences' }).click();
    await page.getByRole('heading', { name: 'Discard profile changes?', exact: true }).waitFor();
    await assertModalKeyboardLoop(page, 'Profile discard confirmation');
    await page.keyboard.press('Escape');
    await page.getByRole('heading', { name: 'Discard profile changes?', exact: true }).waitFor({ state: 'hidden' });
    assert.equal(
      await page.getByRole('button', { name: 'Cancel editing preferences' }).evaluate((element) => element === document.activeElement),
      true,
      'closing the profile confirmation should restore focus to its trigger',
    );
    await page.getByRole('button', { name: 'Cancel editing preferences' }).click();
    await page.getByRole('heading', { name: 'Discard profile changes?', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Discard changes', exact: true }).click();
    await page.getByText('Prepare for interviews and job opportunities', { exact: true }).last().waitFor();

    for (const viewport of [
      { width: 768, height: 1024 },
      { width: 1280, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      await page.waitForTimeout(250);
      await assertNoHorizontalOverflow(page, 'Profile at ' + viewport.width + 'px');
      await page.screenshot({
        path: join(output, 'learner-profile-' + viewport.width + 'x' + viewport.height + '.png'),
        fullPage: true,
        animations: 'disabled',
      });
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Back to Me' }).click();
    await page.getByRole('heading', { name: 'Me', exact: true }).waitFor({ timeout: 15000 });
    await page.getByRole('button', { name: 'Open Settings', exact: true }).click();
    await page.getByRole('button', { name: 'Open Appearance settings' }).click();
    await page.getByRole('heading', { name: 'Appearance', exact: true }).waitFor({ timeout: 15000 });
    await assertNoHorizontalOverflow(page, 'Appearance settings at 390px');
    await assertAccessible(page, 'Appearance settings at 390px');

    for (const choice of ['Dark', 'Light', 'System']) {
      const radio = page.getByRole('radio', { name: choice + ' theme' });
      await radio.click();
      await page.waitForFunction((label) => (
        document.querySelector('[aria-label="' + label + '"]')?.getAttribute('aria-checked') === 'true'
      ), choice + ' theme', { timeout: 10000 });
      if (choice === 'Dark' || choice === 'Light') {
        await assertAppearanceSurface(page, choice.toLowerCase(), choice + ' Appearance setting');
      }
    }
    const followsDarkSystem = await page.evaluate(() => (
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ));
    await assertAppearanceSurface(
      page,
      followsDarkSystem ? 'dark' : 'light',
      'System Appearance setting',
    );

    await page.screenshot({
      path: join(output, 'learner-appearance-system-390x844.png'),
      fullPage: true,
      animations: 'disabled',
    });
    await page.reload({ waitUntil: 'networkidle', timeout: 45000 });
    await page.getByRole('heading', { name: 'Appearance', exact: true }).waitFor({ timeout: 15000 });
    await page.waitForFunction(() => (
      document.querySelector('[aria-label="System theme"]')?.getAttribute('aria-checked') === 'true'
    ), undefined, { timeout: 15000 });
    await assertNoHorizontalOverflow(page, 'Persisted Appearance settings at 390px');
    await assertAccessible(page, 'Persisted Appearance settings at 390px');

    // Exercise learner sub-routes in the same initialized local browser profile.
    // These checks inspect the actual rendered routes, not only source-level contracts.
    const auditRoute = async (route, width = 390, height = 844) => {
      const label = route.path + ' at ' + width + 'x' + height;
      const previousErrorCount = pageErrors.length;
      await page.setViewportSize({ width, height });
      await page.goto(baseUrl + route.path, { waitUntil: 'networkidle', timeout: 45000 });
      await page.getByRole('heading').first().waitFor({ timeout: 20000 });

      try {
        await assertNoHorizontalOverflow(page, label);
        await assertAccessible(page, label);
        assert.deepEqual(
          pageErrors.slice(previousErrorCount),
          [],
          label + ' runtime errors: ' + pageErrors.slice(previousErrorCount).join('; '),
        );
      } catch (error) {
        const visibleText = await page.locator('body').innerText().catch(() => 'Unable to read page text');
        const fileName = route.path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'route';
        await page.screenshot({
          path: join(output, 'route-audit-failure-' + fileName + '-' + width + '.png'),
          fullPage: true,
          animations: 'disabled',
        });
        throw new Error(
          label + ' failed. URL: ' + page.url() +
          '\\nVisible text: ' + visibleText.slice(0, 1600) +
          '\\nRuntime errors: ' + pageErrors.slice(previousErrorCount).join(' | ') +
          '\\nOriginal failure: ' + String(error),
        );
      }

      if (width === 390) {
        const fileName = route.path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'route';
        await page.screenshot({
          path: join(output, 'route-audit-' + fileName + '-390.png'),
          fullPage: true,
          animations: 'disabled',
        });
      }
    };

    const learnerRoutes = [
      { path: '/path', name: 'Learning path' },
      { path: '/plan', name: 'Plan overview' },
      { path: '/weekly-review', name: 'Weekly review' },
      { path: '/lesson/intro-basics', name: 'Lesson detail' },
      { path: '/lesson/player/intro-basics', name: 'Lesson player' },
      { path: '/lesson/summary/intro-basics', name: 'Lesson summary' },
      { path: '/practice/free-talk', name: 'Free Talk' },
      { path: '/practice/role-play', name: 'Role-play' },
      { path: '/practice/session?mode=free-talk&scenarioId=daily-reflection&level=A2', name: 'Conversation session' },
      { path: '/practice/summary?mode=free-talk', name: 'Conversation summary' },
      { path: '/practice/grammar', name: 'Grammar' },
      { path: '/language', name: 'Language Worlds library' },
      { path: '/language/everyday-english', name: 'Everyday English world' },
      { path: '/language/mission/meet-someone-new', name: 'Meet someone new mission' },
      { path: '/language/mission/meet-someone-new/words', name: 'Mission words' },
      { path: '/language/mission/meet-someone-new/grammar', name: 'Mission Grammar in Use' },
      { path: '/language/mission/meet-someone-new/phrases', name: 'Mission phrases' },
      { path: '/language/mission/meet-someone-new/practice', name: 'Mission guided sentence practice' },
      { path: '/language/mission/meet-someone-new/speak', name: 'Mission speaking brief' },
      { path: '/language/mission/meet-someone-new/retrieval', name: 'Mission active vocabulary recall' },
      { path: '/practice/listening', name: 'Listening availability' },
      { path: '/practice/pronunciation', name: 'Pronunciation readiness' },
      { path: '/practice/debate', name: 'Phase 2 Debate UI preview' },
      { path: '/practice/group-discussion', name: 'Phase 2 Group Discussion UI preview' },
      { path: '/words', name: 'Vocabulary catalogue' },
      { path: '/word/introduce', name: 'Word detail' },
      { path: '/words/review', name: 'Vocabulary review' },
      { path: '/progress/skill/speaking', name: 'Skill detail' },
      { path: '/progress/skill/interaction', name: 'Interaction skill detail' },
      { path: '/progress/skill/discourse', name: 'Discourse skill detail' },
      { path: '/reminders', name: 'Daily reminder' },
      { path: '/packs', name: 'Pack Manager' },
      { path: '/settings', name: 'Settings home' },
      { path: '/settings/learning', name: 'Learning settings' },
      { path: '/settings/audio', name: 'Audio settings' },
      { path: '/settings/accessibility', name: 'Accessibility settings' },
      { path: '/settings/privacy', name: 'Privacy settings' },
      { path: '/settings/storage', name: 'Storage settings' },
      { path: '/settings/about', name: 'About settings' },
    ];

    for (const route of learnerRoutes) {
      await auditRoute(route);

      if (route.path === '/lesson/player/intro-basics') {
        await page.getByRole('button', { name: 'Pause preview', exact: true }).click();
        await page.getByRole('heading', { name: 'Preview paused', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Resume preview', exact: true }).click();
        await page.getByText('PHRASE TO PRACTISE', { exact: true }).first().waitFor();
        await page.getByRole('button', { name: 'Exit preview', exact: true }).click();
        await page.getByRole('heading', { name: 'Leave this sample lesson?', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Keep learning', exact: true }).click();
        await page.getByRole('button', { name: 'Exit preview', exact: true }).click();
        await page.getByRole('button', { name: 'Save and exit', exact: true }).click();
        await page.getByRole('heading', { name: 'Your first introduction', exact: true }).waitFor();

        // Walk every lesson activity interface and verify read-only history navigation.
        await page.setViewportSize({ width: 390, height: 844 });
        await page.getByRole('button', { name: 'Start sample lesson', exact: true }).click();
        await page.getByText('PHRASE TO PRACTISE', { exact: true }).first().waitFor();
        await assertNoHorizontalOverflow(page, 'lesson repeat panel at 390px');
        await assertAccessible(page, 'lesson repeat panel at 390px');
        await page.screenshot({ path: join(output, 'lesson-repeat-390.png'), fullPage: true, animations: 'disabled' });
        await page.getByRole('button', { name: 'Skip for now', exact: true }).click();
        await page.getByText('READ THIS PASSAGE', { exact: true }).first().waitFor();
        await page.getByText('Skipped for now. This required activity remains incomplete and must be revisited before the sample preview can finish.', { exact: true }).waitFor();

        await page.getByRole('button', { name: 'Continue text preview', exact: true }).click();
        await page.getByText('SENTENCE', { exact: true }).first().waitFor();
        await page.getByRole('button', { name: 'Previous step', exact: true }).click();
        await page.getByText('READ-ONLY REVIEW', { exact: true }).waitFor();
        assert.equal(await page.getByRole('textbox', { name: 'Your sample response' }).count(), 0, 'previous activity review must not expose an editable response');
        await assertNoHorizontalOverflow(page, 'lesson read-only review at 390px');
        await assertAccessible(page, 'lesson read-only review at 390px');
        await page.getByRole('button', { name: 'Return to current activity', exact: true }).click();
        await page.waitForFunction(() => {
          const body = document.body.innerText;
          return body.includes('CURRENT STEP') && body.includes('SENTENCE');
        }, null, { timeout: 8000 });
        const restoredSentenceText = await page.locator('body').innerText();
        assert.ok(restoredSentenceText.includes('CURRENT STEP') && restoredSentenceText.includes('SENTENCE'), 'returning from read-only review must restore the active Sentence activity');
        await assertNoHorizontalOverflow(page, 'lesson sentence panel after read-only review at 390px');
        await assertAccessible(page, 'lesson sentence panel after read-only review at 390px');
        await page.screenshot({ path: join(output, 'lesson-sentence-390.png'), fullPage: true, animations: 'disabled' });
        await page.getByRole('button', { name: 'Show hint', exact: true }).click();
        await page.getByText('Use “is” to connect the subject and the name.', { exact: true }).waitFor();
        const sentenceResponse = page.getByRole('textbox', { name: 'Your sample response' });
        await sentenceResponse.fill('are');
        await page.getByRole('button', { name: 'Check sample answer', exact: true }).click();
        await page.getByText('Try again', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Clear response and try again', exact: true }).click();
        await sentenceResponse.fill('is');
        await page.getByRole('button', { name: 'Check sample answer', exact: true }).click();
        await page.getByRole('button', { name: 'Continue to next activity', exact: true }).click();

        await page.getByText('QUESTION', { exact: true }).first().waitFor();
        const quickResponse = page.getByRole('textbox', { name: 'Your sample response' });
        await quickResponse.fill('I live in Mumbai.');
        await page.reload();
        await page.getByText('QUESTION', { exact: true }).first().waitFor({ timeout: 15000 });
        const resumedQuickResponse = page.getByRole('textbox', { name: 'Your sample response' });
        assert.equal(await resumedQuickResponse.inputValue(), '', 'an interrupted lesson should restore its activity position but not its temporary response');
        await assertNoHorizontalOverflow(page, 'resumed lesson activity at 390px');
        await assertAccessible(page, 'resumed lesson activity at 390px');
        await resumedQuickResponse.fill('I live in Mumbai.');
        await page.getByRole('button', { name: 'Show example response', exact: true }).click();
        await page.getByText('I live in Pune.', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Submit sample response', exact: true }).click();
        await page.getByText('Preview note', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Continue to next activity', exact: true }).click();

        await page.getByText('SAMPLE TRANSCRIPT', { exact: true }).first().waitFor();
        await page.getByRole('radio', { name: 'The speaker lives in Jaipur now.', exact: true }).click();
        await page.getByRole('button', { name: 'Check selected answer', exact: true }).click();
        await page.getByText('Try again', { exact: true }).waitFor();
        await page.getByRole('radio', { name: 'The speaker comes from Jaipur.', exact: true }).click();
        await page.getByRole('button', { name: 'Check selected answer', exact: true }).click();
        await page.getByText('Sample response checked', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Continue to next activity', exact: true }).click();

        await page.getByText('BUDDY · SAMPLE PROMPT', { exact: true }).first().waitFor();
        const dialogueResponse = page.getByRole('textbox', { name: 'Your sample response' });
        await dialogueResponse.fill('You can call me Yash.');
        await page.getByRole('button', { name: 'Show reply example', exact: true }).click();
        await page.getByText('You can say: “You can call me Asha.”', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Preview my reply', exact: true }).click();
        await page.getByText('No AI model is connected', { exact: false }).waitFor();
        await page.getByRole('button', { name: 'Finish sample preview', exact: true }).click();
        await page.getByText('PHRASE TO PRACTISE', { exact: true }).first().waitFor();
        await page.getByText('You still have 1 required activity to complete.', { exact: false }).waitFor();
        await page.getByRole('button', { name: 'Continue text preview', exact: true }).click();
        await page.getByRole('heading', { name: 'You explored the sample lesson.', exact: true }).waitFor();
        await page.getByText('6 of 6 sample activity patterns were explored in this walkthrough.', { exact: true }).waitFor();
        await page.getByText('Not assessed · Text-only preview', { exact: true }).first().waitFor();
        await assertNoHorizontalOverflow(page, 'lesson summary after six activity previews at 390px');
        await assertAccessible(page, 'lesson summary after six activity previews at 390px');
        await page.screenshot({ path: join(output, 'lesson-summary-390.png'), fullPage: true, animations: 'disabled' });
      }

      if (route.path === '/path') {
        await page.getByRole('tab', { name: 'Week 2: Everyday situations' }).click();
        await page.getByRole('heading', { name: 'Everyday situations', exact: true }).waitFor();
        await page.getByRole('tab', { name: 'Week 1: First conversations' }).click();
        await page.getByRole('heading', { name: 'First conversations', exact: true }).waitFor();
      }

      if (route.path === '/plan') {
        await page.getByRole('tab', { name: 'Week 3: Share experiences' }).click();
        await page.getByText('Talk about yesterday', { exact: true }).waitFor();
        const tuesday = page.getByRole('button', { name: 'Tuesday, not selected' });
        await tuesday.click();
        await page.getByRole('button', { name: 'Tuesday, selected' }).waitFor();
        await page.getByRole('button', { name: 'Preview a missed session' }).click();
        await page.getByRole('button', { name: 'Preview reschedule to Thursday' }).click();
        await page.getByRole('heading', { name: 'Reschedule preview updated', exact: true }).waitFor();
        assert.equal(
          await page.getByRole('button', { name: 'Thursday, selected' }).count(),
          1,
          'reschedule preview should select Thursday',
        );
      }

      if (route.path === '/weekly-review') {
        const focus = page.getByText('Vocabulary revision', { exact: true });
        await focus.click();
        assert.equal(
          await page.getByText('Revisit useful words and phrases.', { exact: true }).count(),
          2,
          'choosing vocabulary revision should update the next-practice preview',
        );
        await page.getByText('Your choice is temporary in this frontend preview.', { exact: false }).waitFor();
      }

      if (route.path === '/practice/free-talk') {
        const search = page.getByRole('textbox', { name: 'Search Free Talk topics' });
        await search.fill('park');
        await page.getByRole('button', { name: 'Preview topic: Describe a place you like', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Preview topic: Talk about something you enjoy', exact: true }).waitFor({ state: 'detached' });
        await page.getByRole('button', { name: 'Clear Free Talk search', exact: true }).click();
        await page.getByRole('radio', { name: 'Personal interests', exact: true }).click();
        await page.getByRole('button', { name: 'Preview topic: Share a small goal', exact: true }).click();
        await page.getByRole('heading', { name: 'Share a small goal', exact: true }).last().waitFor();
        await waitForActiveModalDialog(page);
        await page.getByText('YOUR PRACTICE GOAL', { exact: true }).waitFor();
        await page.getByRole('radio', { name: 'A2', exact: true }).click();
        await page.getByText('This is a session preview setting.', { exact: false }).waitFor();
        await assertNoHorizontalOverflow(page, 'Free Talk topic details at 390px');
        await assertAccessible(page, 'Free Talk topic details at 390px');
        await page.getByRole('button', { name: 'Start this topic', exact: true }).click();
        await page.getByRole('heading', { name: 'Share a small goal', exact: true }).waitFor();
        await page.getByRole('button', { name: 'End conversation', exact: true }).click();
        await page.getByRole('button', { name: 'End preview', exact: true }).click();
        await page.getByRole('heading', { name: 'You explored Free Talk.', exact: true }).waitFor();
        await page.getByText('A2', { exact: true }).waitFor();
        await page.getByText('This is the setup you selected for the preview, not an assessed CEFR level.', { exact: true }).waitFor();
      }

      if (route.path === '/practice/role-play') {
        const search = page.getByRole('textbox', { name: 'Search role-play scenarios' });
        await search.fill('directions');
        assert.equal(await page.getByRole('button', { name: 'Preview scenario: Ask for directions', exact: true }).count(), 1);
        assert.equal(await page.getByRole('button', { name: 'Preview scenario: Order a drink', exact: true }).count(), 0);
        await page.getByRole('button', { name: 'Clear scenario search', exact: true }).click();
        await page.getByRole('radio', { name: 'Introductions', exact: true }).click();
        assert.equal(await page.getByRole('button', { name: 'Preview scenario: Introduce yourself', exact: true }).count(), 1);
        assert.equal(await page.getByRole('button', { name: 'Preview scenario: Order a drink', exact: true }).count(), 0);
        await page.getByRole('button', { name: 'Preview scenario: Introduce yourself', exact: true }).click();
        await page.getByRole('heading', { name: 'Introduce yourself', exact: true }).last().waitFor();
        await waitForActiveModalDialog(page);
        await page.getByText('Meeting someone new at college', { exact: true }).last().waitFor();
        await page.getByText('YOUR PRACTICE GOAL', { exact: true }).waitFor();
        await page.getByRole('radio', { name: 'B1', exact: true }).click();
        await assertNoHorizontalOverflow(page, 'role-play scenario details sheet at 390px');
        await assertAccessible(page, 'role-play scenario details sheet at 390px');
        await page.getByRole('button', { name: 'Close bottom sheet', exact: true }).last().click();
        await page.getByRole('heading', { name: 'Practise a real-life moment.', exact: true }).waitFor();
      }

      if (route.path.startsWith('/practice/session?')) {
        await page.getByRole('button', { name: 'Open session guide', exact: true }).click();
        await page.getByRole('heading', { name: 'Session guide', exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await page.getByText('YOUR PRACTICE GOAL', { exact: true }).waitFor();
        await assertAccessible(page, 'conversation session guide sheet at 390px');
        await page.getByRole('button', { name: 'Got it', exact: true }).click();

        await page.getByTestId('conversation-state-preview').waitFor();
        await assertNoHorizontalOverflow(page, 'AI Talk voice state panel at 390px');
        await assertAccessible(page, 'AI Talk voice state panel at 390px');
        await page.getByRole('button', { name: 'Explore voice states', exact: true }).click();
        await page.getByRole('heading', { name: 'Conversation state preview', exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await page.getByRole('button', { name: 'Preview state: Microphone permission', exact: true }).click();
        await page.getByRole('button', { name: 'Preview permission denied', exact: true }).click();
        await page.getByText('Microphone not allowed', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Review permission again', exact: true }).click();
        await page.getByRole('button', { name: 'Preview permission granted', exact: true }).click();
        await page.getByRole('button', { name: 'Finish speaking', exact: true }).click();
        await page.getByRole('button', { name: 'Show completed transcript', exact: true }).click();
        await page.getByRole('button', { name: 'Continue to Buddy', exact: true }).click();
        await page.getByRole('button', { name: 'Preview Buddy reply', exact: true }).click();
        await page.getByText('POST-UTTERANCE CAPTION · AUTHORED SAMPLE', { exact: true }).waitFor();
        await page.getByText('This is fixed preview text, not live speech or generated audio.', { exact: true }).waitFor();
        await page.getByText('Headset connected · Off', { exact: true }).click();
        await page.getByRole('button', { name: 'Interrupt Buddy (headset preview)', exact: true }).click();
        await page.getByRole('button', { name: 'Return to your turn', exact: true }).click();
        await page.getByRole('button', { name: 'Explore voice states', exact: true }).click();
        await page.getByRole('button', { name: 'Preview state: No speech detected', exact: true }).click();
        await page.getByRole('button', { name: 'Try speaking again', exact: true }).click();
        await page.getByRole('button', { name: 'Explore voice states', exact: true }).click();
        await page.getByRole('button', { name: 'Preview state: Could you repeat that?', exact: true }).click();
        await page.getByRole('button', { name: 'Repeat this turn', exact: true }).click();
        await page.getByRole('button', { name: 'Explore voice states', exact: true }).click();
        await page.getByRole('button', { name: 'Preview state: Tutor model unavailable', exact: true }).click();
        await page.getByRole('button', { name: 'Continue with scripted fallback', exact: true }).click();
        await page.getByRole('button', { name: 'Play fixed example turn', exact: true }).click();
        await page.getByRole('button', { name: 'Finish Buddy turn', exact: true }).click();
        await page.getByRole('button', { name: 'Explore voice states', exact: true }).click();
        await page.getByRole('button', { name: 'Preview state: Memory is running low', exact: true }).click();
        await page.getByRole('button', { name: 'Continue with scripted fallback', exact: true }).click();
        await page.getByRole('button', { name: 'Play fixed example turn', exact: true }).click();
        await page.getByRole('button', { name: 'Finish Buddy turn', exact: true }).click();
        await page.getByRole('button', { name: 'Explore voice states', exact: true }).click();
        await page.getByRole('button', { name: 'Preview state: Device needs a short break', exact: true }).click();
        await page.getByRole('button', { name: 'Continue with scripted fallback', exact: true }).click();
        await page.getByRole('button', { name: 'Play fixed example turn', exact: true }).click();
        await page.getByRole('button', { name: 'Finish Buddy turn', exact: true }).click();

        const response = page.getByRole('textbox', { name: 'Write a sample conversation reply' });
        await response.fill('I went to college today.');
        await page.getByRole('button', { name: 'Add response to preview', exact: true }).click();
        await page.getByText('I went to college today.', { exact: true }).waitFor();
        await page.getByText('NOT GENERATED FROM YOUR REPLY', { exact: true }).waitFor();
        await page.getByText('Sample response added to this preview.', { exact: true }).waitFor();

        await page.getByRole('button', { name: 'View sample transcript', exact: true }).click();
        await page.getByRole('heading', { name: 'Sample transcript', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Hide sample transcript', exact: true }).click();
        await page.getByRole('button', { name: 'Pause preview', exact: true }).click();
        await page.getByText('Preview paused', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Resume preview', exact: true }).click();
        await page.getByText('Conversation preview ready', { exact: true }).waitFor();

        await page.getByRole('button', { name: 'End conversation', exact: true }).click();
        await page.getByRole('heading', { name: 'End this conversation preview?', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Cancel', exact: true }).click();
        await page.getByRole('button', { name: 'End conversation', exact: true }).click();
        await page.getByRole('button', { name: 'End preview', exact: true }).click();
        await page.getByRole('heading', { name: 'You explored Free Talk.', exact: true }).waitFor();
      }

      if (route.path === '/words') {
        await page.getByRole('heading', { name: 'Words that power real conversations.', exact: true }).waitFor();
        await page.getByText('SAMPLE WORD BANK', { exact: true }).waitFor();
        const filters = page.getByRole('radiogroup', { name: 'Filter vocabulary by part of speech' }).getByRole('radio');
        assert.equal(await filters.count(), 4, 'the sample catalogue should expose four part-of-speech filters');
        const topicFilters = page.getByRole('radiogroup', { name: 'Filter vocabulary by topic' }).getByRole('radio');
        assert.equal(await topicFilters.count(), 4, 'the sample catalogue should expose four topic filters');
        await page.getByRole('radio', { name: 'Nouns', exact: true }).click();
        await page.getByText('3 sample words', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'vocabulary noun filter at 390px');
        await assertAccessible(page, 'vocabulary noun filter at 390px');

        await page.getByRole('radio', { name: 'Verbs', exact: true }).click();
        await page.getByText('5 sample words', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'vocabulary verb filter at 390px');
        await assertAccessible(page, 'vocabulary verb filter at 390px');

        await page.getByRole('radio', { name: 'Adjectives', exact: true }).click();
        await page.getByText('2 sample words', { exact: true }).waitFor();
        await page.getByRole('radio', { name: 'All words', exact: true }).click();

        await page.getByRole('radio', { name: 'Everyday communication', exact: true }).click();
        await page.getByText('4 sample words', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'vocabulary everyday communication topic at 390px');
        await assertAccessible(page, 'vocabulary everyday communication topic at 390px');
        await page.getByRole('radio', { name: 'Learning and growth', exact: true }).click();
        await page.getByText('2 sample words', { exact: true }).waitFor();
        await page.getByRole('radio', { name: 'All topics', exact: true }).click();
        await page.getByText('8 sample words', { exact: true }).waitFor();
        await page.getByText('CORE-3000 COVERAGE', { exact: true }).waitFor();
        await page.getByText('Not measured yet', { exact: true }).waitFor();
        await page.getByText('CEFR level groupings will appear when the reviewed vocabulary curriculum is approved; no level is inferred for sample words.', { exact: true }).waitFor();

        const search = page.getByRole('textbox', { name: 'Search sample vocabulary' });
        await search.fill('confident');
        await page.getByText('1 sample word', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Open word confident', exact: true }).waitFor();
        await search.fill('no-such-sample-term');
        await page.getByRole('heading', { name: 'No matching sample words', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Clear search and filters', exact: true }).click();
        await page.getByText('8 sample words', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'vocabulary catalogue at 390px');
        await assertAccessible(page, 'vocabulary catalogue at 390px');

        await page.getByRole('button', { name: 'Start sample review', exact: true }).click();
        await page.getByRole('heading', { name: 'Build your everyday word bank.', exact: true }).waitFor();

        // Verify the wide-screen master/detail catalogue rather than only the compact list.
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.goto(baseUrl + '/words', { waitUntil: 'networkidle', timeout: 45000 });
        await page.getByRole('heading', { name: 'Words that power real conversations.', exact: true }).waitFor();
        await page.getByLabel('Vocabulary list and selected word').waitFor();
        await page.getByRole('button', { name: 'Select word question', exact: true }).click();
        await page.getByText('question', { exact: true }).last().waitFor();
        await assertNoHorizontalOverflow(page, 'wide vocabulary master/detail at 1280px');
        await assertAccessible(page, 'wide vocabulary master/detail at 1280px');
        await page.screenshot({
          path: join(output, 'vocabulary-master-detail-1280x900.png'),
          fullPage: true,
          animations: 'disabled',
        });
      }

      if (route.path === '/word/introduce') {
        await page.getByRole('heading', { name: 'introduce', exact: true }).first().waitFor();
        await page.getByText('MEANING', { exact: true }).waitFor();
        await page.getByText('EXAMPLE IN CONTEXT', { exact: true }).waitFor();
        await page.getByText('RELATED WORD FORMS', { exact: true }).waitFor();
        await page.getByText('introduces', { exact: true }).waitFor();
        await page.getByText('introducing', { exact: true }).waitFor();
        await page.getByText('USEFUL PHRASES', { exact: true }).waitFor();
        await page.getByText('introduce yourself', { exact: true }).waitFor();
        await page.getByText('Hindi learning help', { exact: true }).waitFor();
        await page.getByText('A reviewed Hindi explanation is not available for this sample word.', { exact: false }).waitFor();
        await page.getByText('Learning hint', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'word detail with forms and phrases at 390px');
        await assertAccessible(page, 'word detail with forms and phrases at 390px');
        await page.getByRole('button', { name: 'Why is pronunciation audio unavailable?', exact: true }).click();
        await page.getByRole('heading', { name: 'Pronunciation audio is not available', exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await page.getByText('No fabricated playback', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'word pronunciation info sheet at 390px');
        await assertAccessible(page, 'word pronunciation info sheet at 390px');
        await page.getByRole('button', { name: 'Understood', exact: true }).click();

        await page.getByRole('button', { name: 'Review this word', exact: true }).click();
        await page.getByRole('heading', { name: 'Practise one word at a time.', exact: true }).waitFor();
        await page.getByText('WORD 1 OF 1', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Reveal meaning and example', exact: true }).click();
        await page.getByRole('button', { name: 'Getting there', exact: true }).click();
        await page.getByRole('heading', { name: 'You are building familiarity', exact: true }).waitFor();
        await page.getByRole('button', { name: 'View review summary', exact: true }).click();
        await page.getByRole('heading', { name: 'You explored 1 word.', exact: true }).waitFor();
        await page.getByText('No learning record was saved', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'single-word review summary at 390px');
        await assertAccessible(page, 'single-word review summary at 390px');
      }

      if (route.path === '/words/review') {
        await page.getByRole('heading', { name: 'Build your everyday word bank.', exact: true }).waitFor();
        await page.getByRole('button', { name: 'View sample review queue', exact: true }).click();
        await page.getByRole('heading', { name: 'Sample review queue', exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await page.getByText('Current word', { exact: true }).waitFor();
        await page.getByText('Upcoming in this preview', { exact: true }).first().waitFor();
        await page.getByText('Production review states', { exact: true }).waitFor();
        for (const status of ['New', 'Learning', 'Due', 'Provisional', 'Retained', 'Needs relearning']) {
          await page.getByText(status, { exact: true }).waitFor();
        }
        await page.getByText('These are planned status meanings, not live states. No status, due date or retention result is assigned to this sample queue.', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'sample review queue sheet at 390px');
        await assertAccessible(page, 'sample review queue sheet at 390px');
        await page.getByRole('button', { name: 'Return to review', exact: true }).click();

        await page.getByRole('button', { name: 'Exit sample vocabulary review', exact: true }).click();
        await page.getByRole('heading', { name: 'Leave this sample review?', exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await page.getByRole('button', { name: 'Keep reviewing', exact: true }).click();

        await page.getByRole('button', { name: 'Reveal meaning and example', exact: true }).click();
        await page.getByText('MEANING', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Review again', exact: true }).click();
        await page.getByRole('heading', { name: 'Let’s revisit this word', exact: true }).waitFor();
        await page.getByText('Your choice is held only in this preview session.', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next sample word', exact: true }).click();

        await page.getByRole('button', { name: 'Reveal meaning and example', exact: true }).click();
        await page.getByRole('button', { name: 'Getting there', exact: true }).click();
        await page.getByRole('heading', { name: 'You are building familiarity', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next sample word', exact: true }).click();

        await page.getByRole('button', { name: 'Reveal meaning and example', exact: true }).click();
        await page.getByRole('button', { name: 'I know it', exact: true }).click();
        await page.getByRole('button', { name: 'Next sample word', exact: true }).click();

        await page.getByRole('button', { name: 'Reveal meaning and example', exact: true }).click();
        await page.getByRole('button', { name: 'Review again', exact: true }).click();
        await page.getByRole('button', { name: 'Next sample word', exact: true }).click();

        await page.getByRole('button', { name: 'Reveal meaning and example', exact: true }).click();
        await page.getByRole('button', { name: 'I know it', exact: true }).click();
        await page.getByRole('button', { name: 'View review summary', exact: true }).click();

        await page.getByRole('heading', { name: 'You explored 5 words.', exact: true }).waitFor();
        await page.getByText('2 responses', { exact: true }).first().waitFor();
        await page.getByText('1 response', { exact: true }).waitFor();
        await page.getByText('No learning record was saved', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'vocabulary review summary at 390px');
        await assertAccessible(page, 'vocabulary review summary at 390px');
      }

      if (route.path === '/(tabs)/progress' || route.path === '/progress') {
        await page.getByText('Verified activity timeline', { exact: true }).waitFor();
        await page.getByText('No approved lesson activity yet', { exact: true }).waitFor();
        await page.getByText('PRACTICE MINUTES', { exact: true }).waitFor();
        await page.getByText('VOCABULARY COVERAGE', { exact: true }).waitFor();
        await page.getByText('Session duration tracking is not connected.', { exact: true }).waitFor();
        await page.getByText('The approved Core-3000 catalogue and retained-word evidence are not connected.', { exact: true }).waitFor();
        for (const competency of [
          'Listening comprehension',
          'Speaking fluency',
          'Pronunciation and intelligibility',
          'Grammar in use',
          'Vocabulary',
          'Interaction',
          'Discourse and coherence',
        ]) {
          await page.getByText(competency, { exact: true }).waitFor();
        }
        await assertNoHorizontalOverflow(page, 'progress overview with seven competencies at 390px');
        await assertAccessible(page, 'progress overview with seven competencies at 390px');
        const firstAttempt = page.getByRole('button', { name: /View sample attempt:/ }).first();
        if (await firstAttempt.count()) {
          await firstAttempt.click();
          await page.getByText('PREVIEW ATTEMPT', { exact: true }).waitFor();
        await waitForActiveModalDialog(page);
          await page.getByText('Typed responses are not stored.', { exact: false }).waitFor();
          await waitForActiveModalDialog(page);
          await assertNoHorizontalOverflow(page, 'progress attempt detail sheet at 390px');
          await assertAccessible(page, 'progress attempt detail sheet at 390px');
          await page.getByRole('button', { name: 'Close attempt details', exact: true }).click();
        }
      }

      if (route.path === '/progress/skill/speaking') {
        await page.getByText('NOT YET MEASURED', { exact: true }).waitFor();
        await page.getByText('SKILL SCORE', { exact: true }).waitFor();
        await page.getByText('Evidence needed for an insight', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'How skill insights work', exact: true }).click();
        await page.getByRole('heading', { name: 'How skill insights work', exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await page.getByText('Evidence before estimates', { exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await assertNoHorizontalOverflow(page, 'skill insight explanation sheet at 390px');
        await assertAccessible(page, 'skill insight explanation sheet at 390px');
        await page.getByRole('button', { name: 'Got it', exact: true }).click();
        await page.getByRole('button', { name: 'Explore this practice area', exact: true }).waitFor();
      }

      if (route.path === '/progress/skill/interaction' || route.path === '/progress/skill/discourse') {
        const isInteraction = route.path.endsWith('/interaction');
        const expectedTitle = isInteraction ? 'Interaction' : 'Discourse and coherence';
        await page.getByRole('heading', { name: expectedTitle, exact: true }).waitFor();
        await page.getByText('NOT YET MEASURED', { exact: true }).waitFor();
        await page.getByText('Evidence needed for an insight', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Explore this practice area', exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, expectedTitle + ' skill detail at 390px');
        await assertAccessible(page, expectedTitle + ' skill detail at 390px');
      }

      if (route.path === '/practice/listening') {
        await page.getByRole('heading', { name: 'Everyday conversation', exact: true }).waitFor();
        assert.equal(await page.getByRole('button', { name: 'Play listening audio', exact: true }).isDisabled(), true);
        assert.equal(await page.getByRole('button', { name: 'Replay ten seconds', exact: true }).isDisabled(), true);

        await page.getByRole('button', { name: 'Show transcript', exact: true }).click();
        await page.getByRole('heading', { name: 'Transcript is not available', exact: true }).waitFor();
        await page.getByText('No verified transcript is installed', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'listening transcript-unavailable sheet at 390px');
        await assertAccessible(page, 'listening transcript-unavailable sheet at 390px');
        await page.getByRole('button', { name: 'Close transcript information', exact: true }).click();

        await page.getByRole('radio', { name: '0.75×', exact: true }).click();
        assert.equal(await page.getByRole('radio', { checked: true }).count(), 1, 'listening preview speed must be mutually exclusive');
        await page.getByText('Selected preview speed: 0.75×.', { exact: false }).waitFor();

        await page.getByRole('button', { name: 'Preview player control states', exact: true }).click();
        await page.getByRole('heading', { name: 'Listening player states', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next player state', exact: true }).click();
        await page.getByRole('heading', { name: 'Playing state', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next player state', exact: true }).click();
        await page.getByRole('heading', { name: 'Paused state', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next player state', exact: true }).click();
        await page.getByRole('heading', { name: 'Interrupted playback', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next player state', exact: true }).click();
        await page.getByRole('heading', { name: 'Transcript unavailable', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next player state', exact: true }).click();
        await page.getByRole('heading', { name: 'Playback finished', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next player state', exact: true }).click();
        await page.getByRole('heading', { name: 'Audio file missing', exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'listening missing-audio walkthrough state at 390px');
        await assertAccessible(page, 'listening missing-audio walkthrough state at 390px');
        await page.getByRole('button', { name: 'Restart player walkthrough', exact: true }).click();
        await page.getByRole('heading', { name: 'Preparing player', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Close walkthrough', exact: true }).click();

        await page.getByRole('button', { name: 'Why is it unavailable?', exact: true }).click();
        await page.getByRole('heading', { name: 'Listening is not ready yet', exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await page.getByText('What is needed?', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'listening readiness bottom sheet at 390px');
        await assertAccessible(page, 'listening readiness bottom sheet at 390px');
        await page.getByRole('button', { name: 'Close bottom sheet', exact: true }).last().click();
      }

      if (route.path === '/practice/pronunciation') {
        await page.getByText('PHRASE TO PRACTISE', { exact: true }).waitFor();
        await page.getByText('Word-level feedback preview', { exact: true }).waitFor();
        await page.getByText('EXPECTED WORD 1', { exact: true }).waitFor();
        await page.getByText('RECOGNIZED WORD', { exact: true }).first().waitFor();
        await page.getByText('Confidence unavailable', { exact: true }).first().waitFor();
        assert.equal(await page.getByRole('button', { name: 'Start speaking', exact: true }).isDisabled(), true);

        await page.getByRole('button', { name: 'Preview speaking states', exact: true }).click();
        await page.getByRole('heading', { name: 'Speaking attempt states', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next speaking state', exact: true }).click();
        await page.getByRole('heading', { name: 'Permission denied', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Preview permission granted', exact: true }).click();
        await page.getByRole('heading', { name: 'Permission granted', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next speaking state', exact: true }).click();
        await page.getByRole('heading', { name: 'Ready to begin', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next speaking state', exact: true }).click();
        await page.getByRole('heading', { name: 'Listening state', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next speaking state', exact: true }).click();
        await page.getByRole('heading', { name: 'Endpointing', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next speaking state', exact: true }).click();
        await page.getByRole('heading', { name: 'Transcription complete', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next speaking state', exact: true }).click();
        await page.getByRole('heading', { name: 'Recognition unclear', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Retry this phrase', exact: true }).click();
        await page.getByRole('heading', { name: 'Listening state', exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'pronunciation retry state at 390px');
        await assertAccessible(page, 'pronunciation retry state at 390px');
        await page.getByRole('button', { name: 'Close walkthrough', exact: true }).click();

        await page.getByRole('button', { name: 'Preview word-level feedback states', exact: true }).click();
        await page.getByRole('heading', { name: 'Word-level feedback states', exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await page.getByText('Awaiting speech evidence', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next feedback state', exact: true }).click();
        await page.getByRole('heading', { name: 'Understood clearly', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next feedback state', exact: true }).click();
        await page.getByRole('heading', { name: 'Try this word again', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next feedback state', exact: true }).click();
        await page.getByRole('heading', { name: 'Recognition was unclear', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next feedback state', exact: true }).click();
        await page.getByRole('heading', { name: 'Accepted pronunciation variant', exact: true }).waitFor();
        await page.getByText('teacher-reviewed, versioned variant list', { exact: false }).waitFor();
        await page.getByRole('button', { name: 'Next feedback state', exact: true }).click();
        await page.getByRole('heading', { name: 'Practise this phrase', exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'pronunciation accepted-variant feedback state at 390px');
        await assertAccessible(page, 'pronunciation accepted-variant feedback state at 390px');
        await page.getByRole('button', { name: 'Close feedback walkthrough', exact: true }).click();

        await page.getByRole('button', { name: 'How feedback works', exact: true }).click();
        await page.getByRole('heading', { name: 'How pronunciation feedback works', exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await page.getByText('Approved word recognition', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'pronunciation guide bottom sheet at 390px');
        await assertAccessible(page, 'pronunciation guide bottom sheet at 390px');
        await page.getByRole('button', { name: 'Understood', exact: true }).click();
      }

      if (route.path === '/packs') {
        await page.getByRole('textbox', { name: 'Search packs' }).fill('speech');
        await page.getByRole('button', { name: 'View details for Speech and AI model packs', exact: true }).waitFor();
        await page.getByRole('button', { name: 'View details for Production lesson packs', exact: true }).waitFor({ state: 'detached' });
        await page.getByRole('button', { name: 'View details for Speech and AI model packs', exact: true }).click();
        await page.getByText('PACK METADATA', { exact: true }).waitFor();
        for (const label of ['Download size', 'Storage required', 'App compatibility', 'Licence and redistribution', 'Attribution', 'Dependencies', 'Plan requirement']) {
          await page.getByText(label, { exact: true }).waitFor();
        }
        await page.getByText('Redistribution review pending', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'speech pack metadata detail at 390px');
        await assertAccessible(page, 'speech pack metadata detail at 390px');
        await page.getByRole('button', { name: 'Close details', exact: true }).click();
        await page.getByRole('button', { name: 'Clear pack search', exact: true }).click();
        await page.getByRole('radio', { name: 'Included', exact: true }).click();
        await page.getByRole('button', { name: 'View details for Demonstration content', exact: true }).waitFor();
        await page.getByRole('button', { name: 'View details for Speech and AI model packs', exact: true }).waitFor({ state: 'detached' });
        await page.getByRole('button', { name: 'Preview transfer states', exact: true }).click();
        await page.getByRole('heading', { name: 'Offline pack transfer', exact: true }).waitFor();
        await page.getByRole('heading', { name: 'Queued', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Continue to preflight', exact: true }).click();
        await page.getByRole('heading', { name: 'Preparing', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Simulate offline', exact: true }).click();
        await page.getByRole('heading', { name: 'Offline · demo', exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'pack offline recovery demo at 390px');
        await assertAccessible(page, 'pack offline recovery demo at 390px');
        await page.getByRole('button', { name: 'Simulate connection restored', exact: true }).click();
        await page.getByRole('heading', { name: 'Preparing', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Simulate low storage', exact: true }).click();
        await page.getByRole('heading', { name: 'Not enough storage', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Preview storage cleared', exact: true }).click();
        await page.getByRole('button', { name: 'Use mobile data', exact: true }).click();
        await page.getByRole('heading', { name: 'Mobile-data confirmation', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Keep Wi-Fi only', exact: true }).click();
        await page.getByRole('heading', { name: 'Waiting for Wi-Fi', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Simulate Wi-Fi available', exact: true }).click();
        await page.getByRole('button', { name: 'Continue on Wi-Fi', exact: true }).click();
        await page.getByRole('heading', { name: 'Downloading', exact: true }).waitFor();
        await page.getByText('42% · SIMULATED PROGRESS · transferred bytes are not measured', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'pack download demo at 390px');
        await assertAccessible(page, 'pack download demo at 390px');
        await page.getByRole('button', { name: 'Pause demo transfer', exact: true }).click();
        await page.getByRole('heading', { name: 'Paused', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Resume demo transfer', exact: true }).click();
        await page.getByRole('button', { name: 'Continue to verification', exact: true }).click();
        await page.getByRole('heading', { name: 'Verifying', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Simulate integrity failure', exact: true }).click();
        await page.getByRole('heading', { name: 'Transfer failed · demo', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Retry demo attempt', exact: true }).click();
        await page.getByRole('button', { name: 'Continue on Wi-Fi', exact: true }).click();
        await page.getByRole('button', { name: 'Continue to verification', exact: true }).click();
        await page.getByRole('button', { name: 'Pass integrity preview', exact: true }).click();
        await page.getByRole('heading', { name: 'Installing', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Complete install preview', exact: true }).click();
        await page.getByRole('heading', { name: 'Ready to use', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Restart walkthrough', exact: true }).click();
        await page.getByRole('button', { name: 'Continue to preflight', exact: true }).click();
        await page.getByRole('button', { name: 'Continue on Wi-Fi', exact: true }).click();
        await page.getByRole('button', { name: 'Pause demo transfer', exact: true }).click();
        await page.getByRole('button', { name: 'Cancel demo transfer', exact: true }).click();
        await page.getByRole('heading', { name: 'Confirm cancellation', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Keep transfer', exact: true }).click();
        await page.getByRole('button', { name: 'Cancel demo transfer', exact: true }).click();
        await page.getByRole('button', { name: 'Confirm cancellation', exact: true }).click();
        await page.getByRole('heading', { name: 'Cancelled · demo', exact: true }).waitFor();
        await assertAccessible(page, 'pack cancellation demo at 390px');
        await page.getByRole('button', { name: 'Close walkthrough', exact: true }).click();

        await page.getByRole('button', { name: 'Preview pack removal', exact: true }).click();
        await page.getByRole('heading', { name: 'Remove downloaded pack?', exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await page.getByText('Example optional speech pack', { exact: true }).waitFor();
        await page.getByText('This is a hypothetical catalogue example, not a pack installed on this device. Confirming changes only this preview.', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'pack removal confirmation at 390px');
        await assertAccessible(page, 'pack removal confirmation at 390px');
        await page.getByRole('button', { name: 'Keep this pack', exact: true }).click();
        await page.getByRole('button', { name: 'Preview pack removal', exact: true }).click();
        await page.getByRole('button', { name: 'Confirm sample removal', exact: true }).click();
        await page.getByRole('heading', { name: 'Sample pack removed · demo', exact: true }).waitFor();
        await page.getByText('No actual pack or file was removed. Learner progress, lesson history and profile settings remain unchanged.', { exact: true }).waitFor();
        await assertAccessible(page, 'pack removal result at 390px');
        await page.getByRole('button', { name: 'Close removal preview', exact: true }).click();

        await page.getByRole('button', { name: 'View details for Demonstration content', exact: true }).click();
        await page.getByRole('heading', { name: 'Demonstration content', exact: true }).last().waitFor();
        await waitForActiveModalDialog(page);
        await page.getByText('AVAILABILITY', { exact: true }).waitFor();
        await page.getByText('PACK METADATA', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Explore sample content', exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'pack detail bottom sheet at 390px');
        await assertAccessible(page, 'pack detail bottom sheet at 390px');
        await page.getByRole('button', { name: 'Close details', exact: true }).click();
      }

      if (route.path === '/(tabs)/me' || route.path === '/me') {
        await page.getByRole('heading', { name: 'Me', exact: true }).waitFor();
        await page.getByText('Your learning profile', { exact: true }).waitFor();
        for (const title of ['Progress', 'Daily reminders', 'Word review', 'Pack Manager', 'Privacy & Data', 'Settings']) {
          await page.getByRole('button', { name: 'Open ' + title, exact: true }).waitFor();
        }
        await assertNoHorizontalOverflow(page, 'Me hub quick access at 390px');
        await assertAccessible(page, 'Me hub quick access at 390px');
      }

      if (route.path === '/profile/edit') {
        await page.getByRole('button', { name: 'Cancel editing preferences', exact: true }).click();
        await page.getByRole('heading', { name: 'Discard profile changes?', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Continue editing', exact: true }).click();
        await page.getByRole('heading', { name: 'What do you want to speak English for?', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Cancel editing preferences', exact: true }).click();
        await page.getByRole('button', { name: 'Discard changes', exact: true }).click();
        await page.getByRole('heading', { name: 'Your learning preferences.', exact: true }).waitFor();
      }

      if (route.path === '/settings') {
        await page.getByRole('heading', { name: 'Settings', exact: true }).waitFor();
        for (const title of ['Appearance', 'Learning', 'Audio & Speech', 'Accessibility', 'Privacy & Data', 'Downloads & Storage', 'About & Licenses']) {
          await page.getByRole('button', { name: 'Open ' + title + ' settings', exact: true }).waitFor();
        }
        await page.getByText('Device-local by design', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'Settings home at 390px');
        await assertAccessible(page, 'Settings home at 390px');
      }

      if (route.path === '/settings/learning') {
        for (const label of ['Learning goal', 'Target timeline', 'Daily practice', 'Native language', 'Speaking comfort (self-reported)']) {
          await page.getByText(label, { exact: true }).waitFor();
        }
        for (const action of ['Edit learning preferences', 'Manage daily reminder', 'View practice progress', 'View full profile']) {
          await page.getByRole('button', { name: action, exact: true }).waitFor();
        }
        await assertNoHorizontalOverflow(page, 'Learning settings at 390px');
        await assertAccessible(page, 'Learning settings at 390px');
      }

      if (route.path === '/settings/accessibility') {
        await page.getByText('System text scale', { exact: true }).waitFor();
        await page.getByText('Reduce motion', { exact: true }).waitFor();
        await page.getByText('System settings control these preferences', { exact: true }).waitFor();
        assert.equal(await page.getByRole('switch').count(), 0, 'read-only Android system preferences must not be shown as app-owned toggles');
        assert.equal(await page.getByRole('radio').count(), 0, 'read-only Android system preferences must not be shown as selectable app preferences');
        const pageText = await page.locator('body').innerText();
        assert.match(pageText, /Reduce motion[\s\S]*(Enabled|Disabled|Checking system preference|Unavailable)/);
        await assertNoHorizontalOverflow(page, 'Accessibility settings at 390px');
        await assertAccessible(page, 'Accessibility settings at 390px');
      }

      if (route.path === '/settings/storage') {
        await page.getByRole('button', { name: 'Open Pack Manager', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Open Pack Manager', exact: true }).click();
        await page.getByRole('heading', { name: 'Pack Manager', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Go back to the previous screen', exact: true }).click();
        await page.getByRole('heading', { name: 'Downloads & Storage', exact: true }).waitFor();
      }

      if (route.path === '/reminders') {
        await page.getByText('Local reminders require the installed app', { exact: true }).waitFor();
        const reminderSwitch = page.getByLabel('Daily practice reminder');
        assert.equal(await reminderSwitch.count(), 1, 'reminder must expose one labelled native switch input');
        assert.equal(await reminderSwitch.isDisabled(), true, 'browser preview must not expose a native reminder switch as active');
        assert.equal(await page.getByRole('button', { name: 'Earlier · 15 min', exact: true }).isDisabled(), true);
        assert.equal(await page.getByRole('button', { name: 'Later · 15 min', exact: true }).isDisabled(), true);
        await assertNoHorizontalOverflow(page, 'Daily reminder unsupported web state at 390px');
        await assertAccessible(page, 'Daily reminder unsupported web state at 390px');
      }

      if (route.path === '/settings/audio') {
        await page.getByRole('heading', { name: 'Voice and speech controls', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Why are audio controls unavailable?', exact: true }).click();
        await page.getByRole('heading', { name: 'Audio services are not connected', exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await page.getByText('Verified voice assets', { exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await assertModalKeyboardLoop(page, 'Audio readiness bottom sheet');
        await assertNoHorizontalOverflow(page, 'Audio settings readiness sheet at 390px');
        await assertAccessible(page, 'Audio settings readiness sheet at 390px');
        await page.keyboard.press('Escape');
        await page.getByRole('heading', { name: 'Audio services are not connected', exact: true }).waitFor({ state: 'hidden' });
        assert.equal(
          await page.getByRole('button', { name: 'Why are audio controls unavailable?', exact: true }).evaluate((element) => element === document.activeElement),
          true,
          'closing the audio readiness sheet should restore focus to its trigger',
        );
        await page.getByRole('button', { name: 'Why are audio controls unavailable?', exact: true }).click();
        await page.getByRole('heading', { name: 'Audio services are not connected', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Close bottom sheet', exact: true }).last().click();
      }

      if (route.path === '/settings/about') {
        await page.getByRole('button', { name: 'Review licence and attribution status', exact: true }).click();
        await page.getByRole('heading', { name: 'Licence and attribution status', exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await page.getByText('Per-asset rights, licence and attribution review', { exact: true }).waitFor();
        await waitForActiveModalDialog(page);
        await assertNoHorizontalOverflow(page, 'About licence sheet at 390px');
        await assertAccessible(page, 'About licence sheet at 390px');
        await page.getByRole('button', { name: 'Understood', exact: true }).click();
      }

      if (route.path === '/settings/privacy') {
        await page.getByRole('heading', { name: 'Privacy & Data', exact: true }).waitFor();
        await page.getByText('Use the installed app for data controls', { exact: true }).waitFor();
        await page.getByText('The local JSON share and destructive deletion controls are available in the installed mobile app.', { exact: true }).waitFor();
        assert.equal(
          await page.getByRole('button', { name: 'Delete all local learner data', exact: true }).count(),
          0,
          'web must not expose native-only destructive local-data controls',
        );
        await assertNoHorizontalOverflow(page, 'Privacy & Data web state at 390px');
        await assertAccessible(page, 'Privacy & Data web state at 390px');
        await page.getByRole('button', { name: 'Review current privacy notice', exact: true }).click();
        await page.getByRole('heading', { name: 'Your data, explained.', exact: true }).waitFor();
        await page.getByText('CURRENT BUILD NOTICE · VERSION 0.1', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Review privacy details', exact: true }).click();
        await page.getByText('What this means in practice', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'Privacy notice details at 390px');
        await assertAccessible(page, 'Privacy notice details at 390px');
        await page.getByRole('button', { name: 'Back to Privacy & Data', exact: true }).click();
        await page.getByRole('heading', { name: 'Privacy & Data', exact: true }).waitFor();
      }

      if (route.path === '/practice/grammar') {
        let options = page.getByRole('radio');
        assert.equal(await options.count(), 3, 'Grammar preview should expose three answer radios');
        assert.deepEqual(
          await Promise.all([0, 1, 2].map((index) => options.nth(index).getAttribute('aria-checked'))),
          ['false', 'false', 'false'],
          'Grammar answer radios should start with no option selected',
        );

        await options.nth(0).click();
        assert.equal(await page.getByRole('radio', { checked: true }).count(), 1, 'Grammar selection must remain mutually exclusive');
        await page.getByRole('button', { name: 'Check sample answer', exact: true }).click();
        await page.getByText('Review the grammar pattern and try once more.', { exact: true }).waitFor();
        assert.equal(await page.getByText('Sample answer:', { exact: false }).count(), 0, 'an incorrect grammar response must not immediately reveal the accepted answer');
        await assertNoHorizontalOverflow(page, 'grammar retry state at 390px');
        await assertAccessible(page, 'grammar retry state at 390px');
        await page.getByRole('button', { name: 'Try this question again', exact: true }).click();

        options = page.getByRole('radio');
        assert.deepEqual(
          await Promise.all([0, 1, 2].map((index) => options.nth(index).getAttribute('aria-checked'))),
          ['false', 'false', 'false'],
          'Retrying a grammar question should clear its temporary selection',
        );
        await options.nth(1).click();
        await page.getByRole('button', { name: 'Check sample answer', exact: true }).click();
        await page.getByText('That completes the sample sentence.', { exact: true }).waitFor();
        await page.getByRole('button', { name: 'Next sample question', exact: true }).click();

        options = page.getByRole('radio');
        await options.nth(0).click();
        await page.getByRole('button', { name: 'Check sample answer', exact: true }).click();
        await page.getByRole('button', { name: 'Try this question again', exact: true }).click();
        options = page.getByRole('radio');
        await options.nth(1).click();
        await page.getByRole('button', { name: 'Check sample answer', exact: true }).click();
        await page.getByRole('button', { name: 'Next sample question', exact: true }).click();

        options = page.getByRole('radio');
        await options.nth(0).click();
        await page.getByRole('button', { name: 'Check sample answer', exact: true }).click();
        await page.getByRole('button', { name: 'View preview summary', exact: true }).click();
        await page.getByRole('heading', { name: 'You explored the sample questions.', exact: true }).waitFor();
        await page.getByText('No grammar result was recorded', { exact: true }).waitFor();
        await assertNoHorizontalOverflow(page, 'grammar preview completion at 390px');
        await assertAccessible(page, 'grammar preview completion at 390px');
      }
    }

        const exercisePhaseTwoPreview = async ({ path, title, fileName }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(baseUrl + path, { waitUntil: 'networkidle', timeout: 45000 });
      await page.getByRole('heading', { name: title, exact: true }).waitFor({ timeout: 15000 });
      await assertNoHorizontalOverflow(page, fileName + ' overview at 390px');
      await assertAccessible(page, fileName + ' overview at 390px');

      await page.getByRole('button', { name: 'Review briefing', exact: true }).click();
      await page.getByRole('heading', { name: 'Before you begin', exact: true }).waitFor();
      await assertNoHorizontalOverflow(page, fileName + ' briefing at 390px');
      await assertAccessible(page, fileName + ' briefing at 390px');
      await page.screenshot({
        path: join(output, fileName + '-briefing-390.png'),
        fullPage: true,
        animations: 'disabled',
      });

      await page.getByRole('button', { name: 'Start text-only preview', exact: true }).click();
      const response = page.getByRole('textbox', { name: 'Your temporary text response' });
      await response.waitFor({ timeout: 15000 });
      await assertNoHorizontalOverflow(page, fileName + ' session at 390px');
      await assertAccessible(page, fileName + ' session at 390px');

      for (let turn = 1; turn <= 3; turn += 1) {
        const answer = 'This is a temporary example contribution for turn ' + turn + '.';
        await response.fill(answer);

        if (turn === 1) {
          await page.getByRole('button', { name: 'Pause preview', exact: true }).click();
          await page.getByRole('heading', { name: 'Preview paused', exact: true }).waitFor();
          await assertNoHorizontalOverflow(page, fileName + ' paused state at 390px');
          await assertAccessible(page, fileName + ' paused state at 390px');
          await page.getByRole('button', { name: 'Resume preview', exact: true }).click();
          await response.waitFor({ timeout: 10000 });
          assert.equal(await response.inputValue(), answer, fileName + ' should resume at the same temporary turn');
        }

        const action = turn === 3 ? 'Finish preview' : 'Submit response';
        await page.getByRole('button', { name: action, exact: true }).click();

        if (turn < 3) {
          await page.getByText('YOUR CONTRIBUTION · TURN ' + (turn + 1), { exact: true }).waitFor({ timeout: 10000 });
          assert.equal(await response.inputValue(), '', 'submitted response must be cleared before the next turn');
          await assertNoHorizontalOverflow(page, fileName + ' turn ' + (turn + 1) + ' at 390px');
          await assertAccessible(page, fileName + ' turn ' + (turn + 1) + ' at 390px');
        } else {
          await page.getByRole('heading', { name: 'Preview complete', exact: true }).waitFor({ timeout: 15000 });
          await assertNoHorizontalOverflow(page, fileName + ' summary at 390px');
          await assertAccessible(page, fileName + ' summary at 390px');
          await page.screenshot({
            path: join(output, fileName + '-summary-390.png'),
            fullPage: true,
            animations: 'disabled',
          });
        }
      }
    };

    await exercisePhaseTwoPreview({
      path: '/practice/debate',
      title: 'AI Debate',
      fileName: 'phase-two-debate',
    });
    await exercisePhaseTwoPreview({
      path: '/practice/group-discussion',
      title: 'AI Group Discussion',
      fileName: 'phase-two-group-discussion',
    });

    // Repeat the rendered route acceptance across every learner route, not only a
    // hand-picked wide-screen subset. This catches layout regressions in Settings,
    // lesson, conversation and availability states as navigation adapts to the window.
    const responsiveMatrixViewports = [
      { width: 360, height: 800, label: 'compact phone' },
      { width: 768, height: 1024, label: 'tablet' },
      { width: 1280, height: 900, label: 'desktop-width' },
    ];

    for (const viewport of responsiveMatrixViewports) {
      for (const route of learnerRoutes) {
        await auditRoute(route, viewport.width, viewport.height);
      }
    }

    assert.deepEqual(pageErrors, [], 'First-launch and learner journey runtime errors: ' + pageErrors.join('; '));
    console.log('Learner E2E passed: onboarding, diagnostic deferral, five tabs, profile save/cancel, appearance System/Dark/Light changes and reload persistence, responsive overflow and accessibility checks.');
  } finally {
    await context.close();
  }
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
    await testFirstLaunchAndLearnerRoutes(browser, baseUrl);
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
