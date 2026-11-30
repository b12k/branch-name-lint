class LintError extends Error {
  public constructor(message: string) {
    super(`[BranchNameLint] ${message}`);
    this.name = 'LintError';
  }
}

const branchNamePatternError = new LintError('Branch name ":branchName:" does not match the pattern');
const branchProtectedError = new LintError('Branch ":branchName:" is protected');

export { branchNamePatternError, branchProtectedError, LintError };
