#!/usr/bin/env node

import { LintError } from './errors';
import { getBranchName } from './get-branch-name';
import { getConfig } from './get-config';
import { lintBranchName } from './lint-branch-name';
import { parseArguments } from './parse-arguments';
import { printError } from './print-error';
import { printHint } from './print-hint';

const RC_FILE_NAME = 'branchnamelint';

async function main() {
  const { name } = parseArguments();
  const [config, branchName] = await Promise.all([getConfig(RC_FILE_NAME), name ?? getBranchName()]);

  try {
    lintBranchName(branchName, config);
  } catch (error: unknown) {
    if (!(error instanceof LintError)) throw error;

    printError(error.message.replace(':branchName:', () => branchName));
    printHint(error, config);
    process.exitCode = 1;
  }
}

try {
  await main();
} catch (error) {
  printError('[BranchNameLint] Unhandled error occurred');
  throw error;
}
