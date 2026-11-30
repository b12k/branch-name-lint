import { appendFile } from 'node:fs/promises';

interface PullRequest {
  base: { ref: string };
  head: { ref: string; repo: null | { id: number }; sha: string };
  merge_commit_sha: null | string;
  merged_at: null | string;
  number: number;
}

interface WorkflowRuns {
  workflow_runs: Array<{
    conclusion: null | string;
    head_repository: null | { id: number };
    pull_requests?: Array<{ number: number }>;
  }>;
}

const { GH_TOKEN, GITHUB_API_URL, GITHUB_OUTPUT, GITHUB_REF_NAME, GITHUB_REPOSITORY, GITHUB_SHA } = process.env;
const PULLS_PER_PAGE = 100;

async function fetchGitHubJson<Result>(endpoint: string) {
  if (!GITHUB_API_URL || !GH_TOKEN) throw new Error('GitHub API URL and token are required.');
  const response = await fetch(`${GITHUB_API_URL}/${endpoint}`, {
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${GH_TOKEN}` },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`GitHub API returned HTTP ${response.status.toString()}.`);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- The GitHub REST endpoints return the declared shapes.
  return (await response.json()) as Result;
}

async function fetchMergedPullRequest(
  { branch, repo, sha }: { branch: string; repo: string; sha: string },
  page = 1,
): Promise<PullRequest | undefined> {
  const pulls = await fetchGitHubJson<Array<PullRequest>>(
    `${repo}/commits/${sha}/pulls?per_page=${PULLS_PER_PAGE.toString()}&page=${page.toString()}`,
  );
  const pull = pulls.find((pr) => pr.merged_at !== null && pr.merge_commit_sha === sha && pr.base.ref === branch);
  if (pull || pulls.length < PULLS_PER_PAGE) return pull;
  return fetchMergedPullRequest({ branch, repo, sha }, page + 1);
}

async function hasSuccessfulCheckRun(repo: string, pr: PullRequest) {
  const headRepoId = pr.head.repo?.id;
  if (headRepoId === undefined) return false;

  const { workflow_runs: runs } = await fetchGitHubJson<WorkflowRuns>(
    `${repo}/actions/workflows/check.yml/runs?${new URLSearchParams({
      branch: pr.head.ref,
      event: 'pull_request',
      head_sha: pr.head.sha,
    }).toString()}`,
  );

  // GitHub can omit pull_requests after the PR branch is deleted.
  const run = runs.find((item) => {
    const pulls = item.pull_requests ?? [];
    return (
      item.head_repository?.id === headRepoId && (pulls.length === 0 || pulls.some((pull) => pull.number === pr.number))
    );
  });
  return run?.conclusion === 'success';
}

if (!GITHUB_OUTPUT) throw new Error('GITHUB_OUTPUT is required.');

let merged = false;
let checked = false;
try {
  const repo = `repos/${GITHUB_REPOSITORY ?? ''}`;
  const pull = await fetchMergedPullRequest({ branch: GITHUB_REF_NAME ?? '', repo, sha: GITHUB_SHA ?? '' });
  if (pull) {
    merged = true;
    checked = await hasSuccessfulCheckRun(repo, pull);
  }
} catch {
  process.stdout.write('::warning::Could not confirm the PR Check run; the release will run Check.\n');
}

await appendFile(GITHUB_OUTPUT, `merged=${merged ? 'true' : 'false'}\nchecked=${checked ? 'true' : 'false'}\n`);
