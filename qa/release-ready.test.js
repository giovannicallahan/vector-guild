/* A release needs a finished, passing Checks run on main for the exact commit. */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const { verdict } = require('../tools/release-ready.js');
const sha = 'a'.repeat(40);
const run = x => ({ head_sha: sha, event: 'push', head_branch: 'main', status: 'completed', conclusion: 'success', run_number: 1, run_attempt: 1, html_url: 'run', ...x });
assert.equal(verdict([run()], sha).ok, true);
for (const x of [{ status: 'in_progress', conclusion: null }, { conclusion: 'cancelled' }, { conclusion: 'failure' }, { event: 'pull_request' }, { head_branch: 'other' }, { head_sha: 'b'.repeat(40) }])
  assert.equal(verdict([run(x)], sha).ok, false, JSON.stringify(x));
assert.equal(verdict([], sha).ok, false);
assert.equal(verdict([run(), run({ run_number: 2, conclusion: 'failure' })], sha).ok, false, 'The newest run decides');
const file = f => fs.readFileSync(path.join(__dirname, '../.github/workflows', f), 'utf8');
const release = file('android-release.yml');
assert.ok(release.indexOf('release-ready.js') > 0 && release.indexOf('release-ready.js') < release.indexOf('build-unsigned-release.sh'), 'The gate runs before the build');
assert.match(file('checks.yml'), /refs\/heads\/main' && github\.sha/);
console.log('PASS release gate');
