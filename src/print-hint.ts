import chalk from 'chalk';

import type { LintError } from './errors';
import type { Config } from './get-config';

import { branchNamePatternError, branchProtectedError } from './errors';

export function printHint(error: LintError, { params, pattern, prohibited }: Config) {
  if (error === branchProtectedError) {
    process.stdout.write(`${chalk.white('Prohibited branch names:')}\n`);
    process.stdout.write(`${chalk.greenBright(`  ${prohibited.join(', ')}`)}\n`);
  } else if (error === branchNamePatternError) {
    process.stdout.write(`${chalk.gray.bold('Branch name')}\n`);
    process.stdout.write(`${chalk.white('  pattern:')} ${chalk.greenBright(pattern)}\n`);

    const entries = Object.entries(params);
    if (entries.length > 0) {
      process.stdout.write(`${chalk.gray.bold('Name params')}\n`);
      for (const [name, patterns] of entries) {
        process.stdout.write(`${chalk.white(`  ${name}:`)} ${chalk.greenBright(patterns.join(', '))}\n`);
      }
    }
  }
  process.stdout.write('\n');
}
