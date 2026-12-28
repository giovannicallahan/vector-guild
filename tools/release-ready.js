#!/usr/bin/env node
/* Is this commit ready to release? Exits 0 only when the newest Checks run on main for it finished and passed.
     node tools/release-ready.js <full commit>
   The repository is public, so no token is needed. GH_TOKEN is used when the workflow provides one. */
'use strict';
const REPO = 'giovannicallahan/vector-guild';
function verdict(runs, commit) {
  const own = runs.filter(r => r.head_sha === commit && r.event === 'push' && r.head_branch === 'main')
    .sort((a, b) => b.run_number - a.run_number || b.run_attempt - a.run_attempt);
  if (!own.length) return { ok: false, why: 'No Checks run on main was found for this commit.' };
  const run = own[0];
  if (run.status !== 'completed') return { ok: false, why: 'Checks are still running: ' + run.html_url };
  if (run.conclusion !== 'success') return { ok: false, why: 'Checks ended as ' + run.conclusion + ': ' + run.html_url };
  return { ok: true, why: 'Checks passed: ' + run.html_url };
}
async function main() {
  const commit = process.argv[2] || '';
  if (!/^[0-9a-f]{40}$/.test(commit)) throw Error('Give the full 40-character commit.');
  const headers = { accept: 'application/vnd.github+json' };
  if (process.env.GH_TOKEN) headers.authorization = 'Bearer ' + process.env.GH_TOKEN;
  const url = 'https://api.github.com/repos/' + REPO + '/actions/workflows/checks.yml/runs?per_page=50&head_sha=' + commit;
  const res = await fetch(url, { headers });
  if (!res.ok) throw Error('GitHub answered ' + res.status + '.');
  const { ok, why } = verdict((await res.json()).workflow_runs, commit);
  console.log(why);
  process.exitCode = ok ? 0 : 1;
}
module.exports = { verdict };
if (require.main === module) main().catch(e => { console.error(e.message); process.exitCode = 1; });
