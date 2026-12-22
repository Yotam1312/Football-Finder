// PostToolUse hook — after backend/prisma/schema.prisma is edited, reminds Claude
// of the two steps that are easy to forget, and of the Windows file-lock problem.

let raw = '';
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let input = {};
  try {
    input = JSON.parse(raw || '{}');
  } catch {
    process.exit(0);
  }

  const filePath = (input.tool_input && input.tool_input.file_path) || '';
  if (!/schema\.prisma$/.test(filePath)) process.exit(0);

  const reminder = [
    'schema.prisma changed. Before relying on the new schema:',
    '1. In backend/: npx prisma migrate dev --name <short_description>  (creates + applies the migration)',
    '2. npx prisma generate  (migrate dev runs it too)',
    'If generate fails with EPERM on query_engine-windows.dll.node, the running dev server holds the file:',
    'ask the user to stop "npm run dev", run generate again, then restart.',
    'Commit the new folder under backend/prisma/migrations/ with the schema change.',
  ].join('\n');

  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: reminder },
  }));
  process.exit(0);
});
