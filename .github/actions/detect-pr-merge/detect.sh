#!/usr/bin/env bash
set -euo pipefail

if ! pulls=$(gh api --paginate "repos/$GITHUB_REPOSITORY/commits/$GITHUB_SHA/pulls"); then
  echo '::warning::Could not look up a merged PR; the release will run Check.'
  printf '%s\n' 'merged=false' 'checked=false' >> "$GITHUB_OUTPUT"
  exit 0
fi

pull=$(jq -cs --arg sha "$GITHUB_SHA" --arg branch "$GITHUB_REF_NAME" '
  add | map(select(.merged_at != null and .merge_commit_sha == $sha and .base.ref == $branch)) | first // empty
' <<< "$pulls")
if [[ -z "$pull" ]]; then
  printf '%s\n' 'merged=false' 'checked=false' >> "$GITHUB_OUTPUT"
  exit 0
fi

echo 'merged=true' >> "$GITHUB_OUTPUT"
head_sha=$(jq -r '.head.sha' <<< "$pull")
head_branch=$(jq -r '.head.ref' <<< "$pull")
head_repo_id=$(jq -r '.head.repo.id // empty' <<< "$pull")
pull_number=$(jq -r '.number' <<< "$pull")
if [[ -z "$head_repo_id" ]]; then
  echo 'checked=false' >> "$GITHUB_OUTPUT"
  exit 0
fi

if ! runs=$(gh api --method GET "repos/$GITHUB_REPOSITORY/actions/workflows/check.yml/runs" \
  -f event=pull_request -f "head_sha=$head_sha" -f "branch=$head_branch"); then
  echo '::warning::Could not look up the PR Check run; the release will run Check.'
  echo 'checked=false' >> "$GITHUB_OUTPUT"
  exit 0
fi

# GitHub can omit pull_requests after the PR branch is deleted.
checked=$(jq -r --argjson repoId "$head_repo_id" --argjson pullNumber "$pull_number" '
  [.workflow_runs[] | select(
    .head_repository.id == $repoId
    and ((.pull_requests | length) == 0 or any(.pull_requests[]; .number == $pullNumber))
  )] | first | .conclusion == "success"
' <<< "$runs")
echo "checked=$checked" >> "$GITHUB_OUTPUT"
