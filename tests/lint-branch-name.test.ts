import { expect, it } from '@rstest/core';

import type { Config } from '../src/get-config';

import { lintBranchName } from '../src/lint-branch-name';

const config: Config = {
  params: { description: ['[a-z0-9-]+'], type: ['feat', 'fix'] },
  pattern: ':type/:description',
  prohibited: ['main'],
};

it('validates each named segment against its configured patterns', () => {
  expect(() => lintBranchName('fix/something-123', config)).not.toThrow();
  expect(() => lintBranchName('wip/something-123', config)).toThrow('does not match the pattern');
  expect(() => lintBranchName('fix/something_else', config)).toThrow('does not match the pattern');
});

it('supports optional segments and validates each wildcard segment', () => {
  const wildcardConfig = { ...config, pattern: ':type{/*description}' };

  expect(() => lintBranchName('feat', wildcardConfig)).not.toThrow();
  expect(() => lintBranchName('feat/cli/add-option', wildcardConfig)).not.toThrow();
  expect(() => lintBranchName('feat/cli/add_option', wildcardConfig)).toThrow('does not match the pattern');
});

it('checks prohibited branch names even when pattern matching is disabled', () => {
  const protectedConfig = { ...config, pattern: '' };

  expect(() => lintBranchName('anything', protectedConfig)).not.toThrow();
  expect(() => lintBranchName('main', protectedConfig)).toThrow('is protected');
});
