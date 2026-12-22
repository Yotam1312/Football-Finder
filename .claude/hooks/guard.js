// PreToolUse hook — blocks two things before they happen:
//   1. Changing backend/.env (it holds secrets; the user edits it, Claude edits .env.example)
//   2. git commit / git push while on the main branch, or pushing straight to main
// Exit code 2 = block the tool call; the message on stderr is shown to Claude.

const { execSync } = require('child_process');

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();

let raw = '';
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let input = {};
  try {
    input = JSON.parse(raw || '{}');
  } catch {
    process.exit(0); // unreadable input — never block on our own bug
  }

  const tool = input.tool_name || '';
  const toolInput = input.tool_input || {};

  const block = (message) => {
    process.stderr.write(message + '\n');
    process.exit(2);
  };

  // Matches backend/.env exactly (not .env.example), with / or \ separators
  const ENV_FILE = /(^|[\s'"=\\/])backend[\\/]\.env(?![\w.])/;

  // ── 1. File tools writing backend/.env ─────────────────────────────────
  if (['Edit', 'Write', 'NotebookEdit', 'MultiEdit'].includes(tool)) {
    if (ENV_FILE.test(toolInput.file_path || '')) {
      block(
        'Blocked by project hook: backend/.env holds secrets and is edited by the user only. ' +
        'Change backend/.env.example instead and tell the user which value to set in backend/.env.'
      );
    }
  }

  if (tool === 'Bash' || tool === 'PowerShell') {
    const cmd = toolInput.command || '';

    // ── 1b. Shell commands writing backend/.env ──────────────────────────
    const writesFile = /(>|sed\s+-i|Set-Content|Add-Content|Out-File|\btee\b|\bmv\b|\bcp\b|\brm\b)/;
    if (ENV_FILE.test(cmd) && writesFile.test(cmd)) {
      block('Blocked by project hook: do not change backend/.env from the shell — ask the user to edit it.');
    }

    // ── 2. git commit / push on main ─────────────────────────────────────
    if (/\bgit\b[^\n|;&]*\b(commit|push)\b/.test(cmd)) {
      let branch = '';
      try {
        branch = execSync('git branch --show-current', { cwd: projectDir, encoding: 'utf8' }).trim();
      } catch {
        // not a git repo or git missing — nothing to protect
      }

      if (branch === 'main') {
        block(
          'Blocked by project hook: you are on main. Work happens on a phase branch ' +
          '(git switch -c phase-NN-short-name), then a PR to main.'
        );
      }

      // Pushing a feature branch onto main, e.g. "git push origin HEAD:main" or "git push origin main"
      if (/\bgit\b[^\n|;&]*\bpush\b[^\n|;&]*(:main\b|\s(origin\s+)?main\b)/.test(cmd)) {
        block('Blocked by project hook: never push to main directly — open a pull request instead.');
      }
    }
  }

  process.exit(0);
});
