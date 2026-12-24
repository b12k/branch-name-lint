import { defineConfig } from '@rspress/core';

export default defineConfig({
  base: '/branch-name-lint/',
  description: 'Flexible git branch name linter with some extra validating features',
  root: 'docs',
  siteOrigin: 'https://b12k.github.io',
  themeConfig: { socialLinks: [{ content: 'https://github.com/b12k/branch-name-lint', icon: 'github', mode: 'link' }] },
  title: 'Branch Name Lint',
});
