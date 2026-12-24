# Branch Name Lint

Check Git branch names against your project's naming conventions.

## Getting started

```sh
pnpm add -D @b12k/branch-name-lint
pnpm exec branch-name-lint
```

## Usage

Validate a specific branch name without switching branches:

```sh
pnpm exec branch-name-lint --name=fix/my-branch-name
```

Add `branch-name-lint` to your `pre-push` hook to validate the current branch before pushing.

## Reference

See the [project README](https://github.com/b12k/branch-name-lint#readme) for the complete usage and configuration reference.
