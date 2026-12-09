import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const requiredWorkflows = [
  '.github/workflows/android-foundation.yml',
  '.github/workflows/backend-regression-acceptance.yml',
  '.github/workflows/local-data-acceptance.yml',
  '.github/workflows/ui-smoke.yml',
  '.github/workflows/ai-runtime-lab.yml',
  '.github/workflows/security-supply-chain.yml',
];

for (const path of requiredWorkflows) {
  const source = readFileSync(new URL('../' + path, import.meta.url), 'utf8');

  assert.match(
    source,
    /^permissions:\s*\n\s+contents:\s+read\s*$/m,
    path + ' must explicitly use read-only repository permissions',
  );
  assert.doesNotMatch(
    source,
    /^\s+(?:contents|actions|packages|security-events):\s*(?:write|admin)\s*$/m,
    path + ' must not request write/admin token permissions',
  );

  const checkoutSteps = [...source.matchAll(
    /^      - name: Checkout\n        uses: actions\/checkout@v4\n([\s\S]*?)(?=^      - name: |^\s{0,6}jobs:|\s*$)/gm,
  )];
  assert.ok(checkoutSteps.length >= 1, path + ' must contain a checkout step');
  for (const checkout of checkoutSteps) {
    assert.match(
      checkout[1],
      /^        with:\n          persist-credentials: false\s*$/m,
      path + ' checkout must not persist the GitHub token in the worktree',
    );
  }
}

const dependabot = readFileSync(
  new URL('../.github/dependabot.yml', import.meta.url),
  'utf8',
);
assert.match(dependabot, /package-ecosystem:\s*npm/);
assert.match(dependabot, /package-ecosystem:\s*github-actions/);
assert.equal((dependabot.match(/interval:\s*weekly/g) ?? []).length, 2);

const supplyChain = readFileSync(
  new URL('../.github/workflows/security-supply-chain.yml', import.meta.url),
  'utf8',
);
assert.match(supplyChain, /npm audit --audit-level=high/);
assert.match(supplyChain, /npm sbom --sbom-format cyclonedx/);
assert.match(supplyChain, /actions\/upload-artifact@v4/);

console.log('Workflow security: least-privilege permissions, checkout credential handling, Dependabot and SBOM/audit gates are configured.');
