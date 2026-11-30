import { match } from 'path-to-regexp';

import type { Config } from './get-config';

import { branchNamePatternError, branchProtectedError } from './errors';

export function lintBranchName(branchName: string, { params, pattern, prohibited }: Config) {
  if (prohibited.includes(branchName)) throw branchProtectedError;
  if (!pattern) return;

  const branch = match(pattern, { decode: (segment) => segment, trailing: false })(branchName);
  if (!branch) throw branchNamePatternError;

  for (const [name, patterns] of Object.entries(params)) {
    const value = branch.params[name];
    if (value !== undefined) {
      const expressions = patterns.map((constraint) => new RegExp(`^(?:${constraint})$`, 'iu'));
      const segments = Array.isArray(value) ? value : [value];
      const matches = segments.every((segment) => expressions.some((expression) => expression.test(segment)));
      if (!matches) throw branchNamePatternError;
    }
  }
}
