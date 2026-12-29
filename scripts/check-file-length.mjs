// Fails when any project file is over 300 lines.
//   npm run lines       checks every file
//   --hook              checks the one file Claude Code just edited (JSON on stdin)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, extname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_LINES = 300;
const EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css', '.json', '.md', '.sql', '.yml', '.yaml', '.kt']);
const EXEMPT = new Set(['package-lock.json']);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function projectFiles() {
  const args = ['ls-files', '-z', '--cached', '--others', '--exclude-standard'];
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
}

function editedFile() {
  const file = JSON.parse(readFileSync(0, 'utf8')).tool_input?.file_path;
  if (!file) return [];
  const path = relative(root, resolve(root, file));
  const outside = path.startsWith('..') || isAbsolute(path) || path.startsWith('node_modules');
  return outside ? [] : [path];
}

function countLines(path) {
  const text = readFileSync(resolve(root, path), 'utf8');
  if (text === '') return 0;
  return text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
}

const isHook = process.argv.includes('--hook');
const tooLong = [...new Set(isHook ? editedFile() : projectFiles())]
  .filter((path) => EXTENSIONS.has(extname(path)) && !EXEMPT.has(path) && existsSync(resolve(root, path)))
  .map((path) => ({ path, lines: countLines(path) }))
  .filter(({ lines }) => lines > MAX_LINES);

if (tooLong.length > 0) {
  for (const { path, lines } of tooLong) console.error(`${path}: ${lines} lines (limit ${MAX_LINES})`);
  console.error('Split these files by responsibility before continuing. See CLAUDE.md.');
  // Exit code 2 sends the message back to Claude Code when run as a hook.
  process.exit(isHook ? 2 : 1);
}
if (!isHook) console.log(`All files are within ${MAX_LINES} lines.`);
