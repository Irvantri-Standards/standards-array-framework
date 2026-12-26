// Dependency-free paired neutrality tests for Standards Array Framework (#48).
// Covers: (1) relocated checkout with spaces, (2) missing Git runtime stop,
// (3) informative-example removal vs executable example test, and (4) CRLF/LF parity.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function listTrackedFiles(root = ROOT) {
  return execFileSync('git', ['ls-files', '-z'], {
    cwd: root,
    encoding: 'utf8',
  }).split('\0').filter(Boolean);
}

export function exitOnGitError(error) {
  if (error.code === 'ENOENT' && error.path === 'git') {
    console.error('Missing required runtime: git is not available on PATH. Install Git and retry.');
  } else if (error.cmd?.startsWith('git ')) {
    console.error('Git command failed. Run from a complete SAF checkout with Git available.');
  } else {
    throw error;
  }
  process.exit(1);
}

function envWithoutPath(emptyBin) {
  const env = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (k.toLowerCase() === 'path') continue;
    env[k] = v;
  }
  env.PATH = emptyBin;
  env.SAF_VERIFY_INNER = '1';
  return env;
}

function runNode(script, cwd, env = {}) {
  return spawnSync(process.execPath, [script], {
    cwd,
    env: { ...process.env, SAF_VERIFY_INNER: '1', ...env },
    encoding: 'utf8',
  });
}

function copyTrackedTree(srcRoot, dstRoot, paths) {
  for (const rel of paths) {
    const src = join(srcRoot, rel);
    const dst = join(dstRoot, rel);
    mkdirSync(dirname(dst), { recursive: true });
    copyFileSync(src, dst);
  }
}

export function runNeutralityTests(trackedPaths, srcRoot = ROOT) {
  const failures = [];
  const baseTmp = mkdtempSync(join(tmpdir(), 'saf neutrality '));
  const relocated = join(baseTmp, 'relocated checkout');
  const emptyBin = join(baseTmp, 'empty bin');
  mkdirSync(relocated, { recursive: true });
  mkdirSync(emptyBin, { recursive: true });

  const check = (name, fn) => {
    try {
      fn();
    } catch (err) {
      failures.push(`${name}: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  try {
    const paths = trackedPaths ?? listTrackedFiles(srcRoot);

    copyTrackedTree(srcRoot, relocated, paths);
    execFileSync('git', ['init', '--quiet'], { cwd: relocated });
    execFileSync('git', ['add', '-A'], { cwd: relocated });

    const origReadme = readFileSync(join(relocated, 'README.md'), 'utf8');
    const origCore = readFileSync(join(relocated, 'SAF-CORE.md'), 'utf8');

    // Pair 1: relocated checkout with spaces (positive + negative).
    check('relocated-spaces:positive', () => {
      const syntax = spawnSync(process.execPath, ['--check', 'scripts/verify.mjs'], {
        cwd: relocated,
        encoding: 'utf8',
      });
      assert.equal(syntax.status, 0, syntax.stderr || syntax.stdout);
      const res = runNode('scripts/verify.mjs', relocated);
      assert.equal(res.status, 0, res.stderr || res.stdout);
      assert.match(res.stdout, /all 15 negative fixtures detected their intended defect/);
      const nested = runNode('verify.mjs', join(relocated, 'scripts'));
      assert.equal(nested.status, 0, nested.stderr || nested.stdout);
      assert.equal(nested.stdout, res.stdout);
    });

    check('relocated-spaces:negative', () => {
      try {
        writeFileSync(join(relocated, 'README.md'), `${origReadme}\n[bad](no-such-file.md)\n`);
        for (const cwd of [relocated, join(relocated, 'scripts')]) {
          const res = runNode(join(relocated, 'scripts/verify.mjs'), cwd);
          assert.notEqual(res.status, 0, 'expected non-zero exit for broken link');
          assert.match(res.stderr, /broken relative link no-such-file\.md/);
        }
      } finally {
        writeFileSync(join(relocated, 'README.md'), origReadme);
      }
    });

    // Pair 2: missing Git runtime produces an actionable stop (positive covered above).
    check('git-runtime:negative', () => {
      const res = spawnSync(process.execPath, ['scripts/verify.mjs'], {
        cwd: relocated,
        env: envWithoutPath(emptyBin),
        encoding: 'utf8',
      });
      assert.notEqual(res.status, 0, 'expected non-zero exit when git is absent');
      assert.match(res.stderr, /Missing required runtime: git/);
    });

    // Pair 3: informative-example removal keeps normative core valid for verify.mjs,
    // while removing the §14.2 JSON example fails the example-dependent harness case SAF-E06.
    check('example-removal:positive', () => {
      const startMarker = '## 14 Supporting Implementation Guidance (Informative)';
      const endMarker = '## 15 Consolidation Decisions and Open Specification Items';
      const startIdx = origCore.indexOf(startMarker);
      const endIdx = origCore.indexOf(endMarker);
      assert.ok(startIdx >= 0 && endIdx > startIdx, 'SAF-CORE.md §14/§15 markers missing');
      const stripped = `${origCore.slice(0, startIdx)}${startMarker}\n\n_(Informative examples removed for test.)_\n\n${origCore.slice(endIdx)}`;
      try {
        writeFileSync(join(relocated, 'SAF-CORE.md'), stripped);
        assert.match(stripped, /## 1 Introduction/);
        assert.match(stripped, /## 2 Vocabulary at a Glance/);
        assert.match(stripped, /## 15 Consolidation Decisions and Open Specification Items/);
        const res = runNode('scripts/verify.mjs', relocated);
        assert.equal(res.status, 0, res.stderr || res.stdout);
      } finally {
        writeFileSync(join(relocated, 'SAF-CORE.md'), origCore);
      }
    });

    check('example-removal:negative', () => {
      const startMarker = '## 14 Supporting Implementation Guidance (Informative)';
      const endMarker = '## 15 Consolidation Decisions and Open Specification Items';
      const startIdx = origCore.indexOf(startMarker);
      const endIdx = origCore.indexOf(endMarker);
      const stripped = `${origCore.slice(0, startIdx)}${startMarker}\n\n_(Informative examples removed for test.)_\n\n${origCore.slice(endIdx)}`;
      try {
        writeFileSync(join(relocated, 'SAF-CORE.md'), stripped);
        const res = runNode('scripts/saf-reference.test.mjs', relocated);
        assert.notEqual(res.status, 0, 'expected SAF-E06 to fail without §14.2 JSON example');
        assert.match(`${res.stdout}\n${res.stderr}`, /SAF-E06/);
      } finally {
        writeFileSync(join(relocated, 'SAF-CORE.md'), origCore);
      }
    });

    // Pair 4: CRLF and LF fenced-code stripping parity + un-fenced negative detection.
    check('crlf-lf:positive', () => {
      try {
        for (const eol of ['\n', '\r\n']) {
          const fence = `${eol}\`\`\`md${eol}[ignored](not-a-real-file.md)${eol}\`\`\`${eol}`;
          writeFileSync(join(relocated, 'README.md'), `${origReadme}${fence}`);
          const res = runNode('scripts/verify.mjs', relocated);
          assert.equal(res.status, 0, `expected ${eol === '\r\n' ? 'CRLF' : 'LF'} fence to be ignored: ${res.stderr}`);
        }
      } finally {
        writeFileSync(join(relocated, 'README.md'), origReadme);
      }
    });

    check('crlf-lf:negative', () => {
      try {
        writeFileSync(join(relocated, 'README.md'), `${origReadme}\r\n[outside](not-a-real-file.md)\r\n`);
        const res = runNode('scripts/verify.mjs', relocated);
        assert.notEqual(res.status, 0, 'expected non-zero exit for un-fenced CRLF broken link');
        assert.match(res.stderr, /broken relative link not-a-real-file\.md/);
      } finally {
        writeFileSync(join(relocated, 'README.md'), origReadme);
      }
    });
  } finally {
    rmSync(baseTmp, { recursive: true, force: true });
  }

  return failures;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let failures;
  try {
    failures = runNeutralityTests();
  } catch (error) {
    exitOnGitError(error);
  }
  if (failures.length) {
    console.error(failures.map((x) => `Neutrality check failed: ${x}`).join('\n'));
    process.exitCode = 1;
  } else {
    console.log('Neutrality paired checks passed (4/4 pairs: relocated-spaces, git-runtime, example-removal, crlf-lf).');
  }
}
