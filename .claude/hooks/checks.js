// Stop hook — before Claude finishes a turn, make sure the code still compiles.
//
// Runs only when source files have changed since the last passing check:
//   backend:  npx tsc --noEmit
//   frontend: npm run lint, npm run build, npm test
// On failure it exits 2: Claude sees the errors and keeps working to fix them.
// The backend Jest suite is NOT run here (it takes ~35 s and needs the DB) — it belongs to the
// Verify step of the workflow. The frontend tests (Vitest, a few seconds) do run here.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

// Windows: use an upper-case drive letter ("a:\..." → "A:\..."). Vitest started from a
// lower-case drive path loads two copies of itself and fails with "failed to find the runner".
const projectDir = (process.env.CLAUDE_PROJECT_DIR || process.cwd()).replace(/^[a-z]:/, (d) => d.toUpperCase());
const STAMP_FILE = path.join(projectDir, '.claude', 'hooks', '.last-check');
const WATCHED = ['backend/src', 'backend/prisma', 'frontend/src'];

let raw = '';
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let input = {};
  try {
    input = JSON.parse(raw || '{}');
  } catch {
    // keep going with defaults
  }

  // Claude is already continuing because of this hook — don't loop forever
  if (input.stop_hook_active) process.exit(0);

  const run = (cmd, cwd) => execSync(cmd, { cwd, encoding: 'utf8', stdio: 'pipe', maxBuffer: 20 * 1024 * 1024 });

  // ── Fingerprint of the current source changes ─────────────────────────
  // Diff of tracked files + names and sizes/mtimes of new untracked files.
  let fingerprint;
  try {
    const diff = run(`git diff HEAD -- ${WATCHED.join(' ')}`, projectDir);
    const untracked = run(`git ls-files --others --exclude-standard -- ${WATCHED.join(' ')}`, projectDir)
      .split('\n')
      .filter(Boolean)
      .map((f) => {
        const stat = fs.statSync(path.join(projectDir, f));
        return `${f}:${stat.size}:${stat.mtimeMs}`;
      })
      .join('\n');

    if (!diff && !untracked) process.exit(0); // nothing changed in source
    fingerprint = crypto.createHash('sha256').update(diff + '\n' + untracked).digest('hex');
  } catch {
    process.exit(0); // git unavailable — skip silently
  }

  // Same changes already passed the checks — skip
  try {
    if (fs.readFileSync(STAMP_FILE, 'utf8').trim() === fingerprint) process.exit(0);
  } catch {
    // no stamp yet
  }

  const checks = [
    { name: 'backend type-check (npx tsc --noEmit)', cmd: 'npx tsc --noEmit', cwd: path.join(projectDir, 'backend') },
    { name: 'frontend lint (npm run lint)', cmd: 'npm run lint', cwd: path.join(projectDir, 'frontend') },
    { name: 'frontend build (npm run build)', cmd: 'npm run build', cwd: path.join(projectDir, 'frontend') },
    { name: 'frontend tests (npm test)', cmd: 'npm test', cwd: path.join(projectDir, 'frontend') },
  ];

  const failures = [];
  for (const check of checks) {
    try {
      run(check.cmd, check.cwd);
    } catch (error) {
      const output = `${error.stdout || ''}${error.stderr || ''}`.trim().split('\n').slice(-40).join('\n');
      failures.push(`✗ ${check.name}\n${output}`);
    }
  }

  if (failures.length > 0) {
    process.stderr.write(
      'Project checks failed — fix these before finishing:\n\n' + failures.join('\n\n') + '\n'
    );
    process.exit(2);
  }

  fs.writeFileSync(STAMP_FILE, fingerprint);
  process.exit(0);
});
