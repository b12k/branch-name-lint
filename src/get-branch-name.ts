import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export async function getBranchName() {
  const { stdout } = await execFileAsync('git', ['branch', '--show-current']);
  return stdout.trim();
}
