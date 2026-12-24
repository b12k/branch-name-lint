import { defineConfig } from '@rspress/core';

export default defineConfig({
  base: '/',
  description: 'Flexible git branch name linter with some extra validating features',
  root: 'docs',
  siteOrigin: 'https://branch-name-lint.b12k.com',
  themeConfig: { socialLinks: [{ content: 'https://github.com/b12k/branch-name-lint', icon: 'github', mode: 'link' }] },
  title: 'Branch Name Lint',
});
