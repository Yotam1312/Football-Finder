// SessionStart hook — prints where the project stands, so every session picks up
// where the last one stopped. Whatever this prints goes into Claude's context.
//
// Shows: current git branch, number of uncommitted files, and the
// "Current Position" section of .planning/STATE.md.

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();

const git = (args) => {
  try {
    return execSync(`git ${args}`, { cwd: projectDir, encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
};

const lines = ['## Football Finder — session start'];

const branch = git('branch --show-current');
const changed = git('status --porcelain').split('\n').filter(Boolean).length;
lines.push(`Branch: ${branch || 'unknown'} · uncommitted files: ${changed}`);
if (branch === 'main') {
  lines.push('You are on main — create a phase branch before changing code (see CLAUDE.md → Workflow).');
}

try {
  const state = fs.readFileSync(path.join(projectDir, '.planning', 'STATE.md'), 'utf8');

  // Frontmatter "stopped_at:" line, if present
  const stoppedAt = state.match(/^stopped_at:\s*(.+)$/m);
  if (stoppedAt) lines.push(`Stopped at: ${stoppedAt[1].trim()}`);

  // The "## Current Position" section, up to the next "## " heading
  const position = state.match(/## Current Position\s*\n([\s\S]*?)(\n## |\n---|$)/);
  if (position) lines.push('', position[1].trim());
} catch {
  lines.push('(.planning/STATE.md not found)');
}

lines.push('', 'Follow the phase workflow in CLAUDE.md. Read .planning/STATE.md and ROADMAP.md before planning new work.');

process.stdout.write(lines.join('\n') + '\n');
