<!-- markdownlint-disable -->

# **<div align="center">Branch Name Lint</div>**

<div align="center">
  <img src="https://bit.ly/branch-name-lint" alt="BranchNameLint">
  <p>Flexible git branch naming convention checker with some extra validating features</p>
  <a href="https://codeclimate.com/github/b12k/branch-name-lint/maintainability">
    <img src="https://api.codeclimate.com/v1/badges/90a30843ffa0d0410003/maintainability">
  </a>
</div>

<!-- markdownlint-enable -->

## Usage

Requires Node.js 24 or newer.

### Globally

```shell
> npm install @b12k/branch-name-lint -g
> branch-name-lint
```

### As development dependency

```shell
> npm install @b12k/branch-name-lint -D
> npm pkg set scripts.lint:branch-name=branch-name-lint
```

### With custom branch names

```shell
> branch-name-lint --name=fix/my-branch-name
```

### Git hook

Using [simple-git-hooks](https://www.npmjs.com/package/simple-git-hooks)

`package.json`

```json
{ "simple-git-hooks": { "pre-push": "branch-name-lint" } }
```

Alternatively, you can use it with [husky](https://www.npmjs.com/package/husky).

## Configuration

### Config schema

```typescript
interface Config {
  pattern: string;
  params: Record<string, string[]>;
  prohibited: string[];
}
```

### User provided configuration

Under the hood **BranchNameLint** uses [cosmiconfig](https://www.npmjs.com/package/cosmiconfig)
to load its configuration.

You can create one of the following:

- `branchnamelint` property in the `package.json` file
- Extensionless "rc file" in `.json` or `.yaml` format
  - `.branchnamelintrc`
- "rc file" with `.json` or `.yaml` extensions
  - `.branchnamelintrc.json`
  - `.branchnamelintrc.yaml`
- "rc file" with `.js` extension
  - `.branchnamelintrc.js`
- ".config.js" file
  - `branchnamelint.config.js`

> don't forget to do `module.exports = {...}` in `.js` config files

**BranchNameLint** will merge found configuration with its defaults.

### Default configuration

```javascript
module.exports = {
  pattern: ':type/:name',
  params: { type: ['fix', 'docs', 'misc', 'improve', 'introduce'], name: ['[a-z0-9-]+'] },
  prohibited: ['ci', 'wip', 'main', 'test', 'build', 'master', 'release'],
};
```

### Linting

**BranchNameLint** uses [path-to-regexp](https://www.npmjs.com/package/path-to-regexp)
to check if branch name matches the `pattern` provided in config.

The linter checks `prohibited` first, then matches the branch against `pattern`.
Each captured parameter with a `params` entry must match one of its regular
expressions in full. For a wildcard, this check applies to each segment.

**Migrating from v1:** Move inline expressions such as `:name([a-z0-9-]+)`
from `pattern` to `params: { name: ['[a-z0-9-]+'] }`. Use `:type{/:name}` for an
optional segment and `:type/*name` for a wildcard. See the
[path-to-regexp documentation](https://www.npmjs.com/package/path-to-regexp)
for more examples.

## Configuration recipes

### Only check for protected branches

```typescript
module.exports = { pattern: '', params: {}, prohibited: ['master', 'main', 'build', 'test', 'wip', 'ci', 'release'] };
```

### Dot-separated username & issue id

`b12k.fix/example-branch-description/lbn-12345`

```typescript
module.exports = {
  pattern: ':username.:type/:desc/:issue',
  params: { type: ['feature', 'fix', 'misc', 'docs'], issue: ['lbn-[a-z0-9-]+'] },
  prohibited: ['master', 'main', 'build', 'test', 'wip', 'ci', 'release'],
};
```

### Scopes for monorepo

`feature/my-awesome-app/yet-another-great-feature`

```text
(imaginary monorepo structure)
root/
    apps/
        my-awesome-app
        another-great-app
    libs/
        very-useful-lib
        shared-lib
    .branchnamelintrc.js
```

```typescript
const fs = require('fs');

const readDirectories = (path) =>
  fs
    .readdirSync(path, { withFileTypes: true })
    .filter((file) => file.isDirectory())
    .map(({ name }) => name);

module.exports = {
  pattern: ':type/:scope/:description',
  params: { type: ['feature', 'fix', 'misc', 'docs'], scope: readDirectories('./apps') },
  prohibited: ['master', 'main', 'build', 'test', 'wip', 'ci', 'release'],
};
```
