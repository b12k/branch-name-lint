/* oxlint-disable no-template-curly-in-string */
import type { Config } from 'release-it';

const { RELEASE_IT_PUSH_REPO } = process.env;

const config: Config = {
  git: {
    commitMessage: 'feat: release ${version} [skip ci]',
    pushArgs: ['--no-verify'],
    ...(RELEASE_IT_PUSH_REPO ? { pushRepo: RELEASE_IT_PUSH_REPO } : {}),
  },
  github: { release: true },
  npm: {
    publishArgs: ['--provenance', '--no-git-checks'],
    publishPackageManager: 'pnpm',
    skipChecks: true,
    tag: 'latest',
  },
  plugins: { '@release-it/conventional-changelog': { infile: 'CHANGELOG.md', preset: 'conventionalcommits' } },
};

export default config;
