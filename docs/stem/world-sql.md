# U06-P06 · SQL

The fictional observatory uses a three-site roster A, B, C with five observations. Site A has values 4, NULL, 2 and site B has values 0, 4. Site C has none. The key investigation starts from the three-site roster. Its inner join yields five matching pairs. The left join yields six rows, including a placeholder for C. Testing the measurement for NULL incorrectly flags A as well. Testing the non-nullable reading identifier isolates C.

Each activity uses local array operations and illustrated query traces. The playable module does not open a database, run supplied SQL or contact a network. The reference dialect is SQLite. Values use ordinary numeric, text and NULL comparisons without a custom collation. The separate ranking example has five synthetic station scores in two regions.

## Assumptions checked against SQLite

1. [CREATE TABLE](https://www.sqlite.org/lang_createtable.html) and [SELECT](https://www.sqlite.org/lang_select.html) establish the distinction between guaranteed unique non-null identifiers, output columns and rows. An ORDER BY with tied keys can have several valid results. One illustrative order is shown until the tie is resolved explicitly.
2. The [expression rules](https://www.sqlite.org/lang_expr.html) distinguish unknown comparison results from measured zero. DISTINCT groups duplicate NULL output markers together. A count of an expression excludes NULL.
3. [Aggregate functions](https://www.sqlite.org/lang_aggfunc.html) distinguish COUNT(*), COUNT(v) and COUNT(DISTINCT v). The outer SUM of an empty intermediate group set is NULL. The row and measurement denominators are kept separate.
4. The [join rules](https://www.sqlite.org/lang_select.html) determine one result per eligible pair. An outer join preserves each unmatched left record once. A later WHERE test can reject those padded rows.
5. [Ordinary CTEs](https://www.sqlite.org/lang_with.html) have statement scope. The [window examples](https://www.sqlite.org/windowfunctions.html) give running totals an explicit ROWS frame and unique order. RANK and DENSE_RANK use score alone to define peers. An additional site order is used outside those windows to display ties.
6. [Query plans](https://www.sqlite.org/eqp.html) and [multi-column index examples](https://www.sqlite.org/queryplanner.html) support the candidate range models. The simulator specifies a plan and counts visited candidates. It offers no planning guarantee, actual timing or I/O estimate. The [snapshot model](https://www.sqlite.org/isolation.html) and [transaction boundary](https://www.sqlite.org/lang_transaction.html) describe an already established read view with a separate writer, no writes by the reader and a new read transaction begun after the commit.

## Verification

Run `node --test qa/stem/world-sql.test.js` in the source root. Eight tests passed locally. They cover 24 activities, 96 timed illustrations, 168 interactive states, 48 starting cases, 24 synthetic journal replays, the complete 192-round adjacent retry cycle and 768 independently solved rank and snapshot prompts.

Node’s built-in SQLite 3.54.1 executed independent queries against an in-memory synthetic database for all 168 settings. For the plans it checks result rows, with candidate counts checked separately against the stated scenarios. For snapshots it queries explicit earlier and later versions. The test does not open a file-backed database or demonstrate real concurrent writes. On runtimes lacking `node:sqlite` the native comparison is explicitly skipped. Device layouts, narration synthesis, caching and the separate final project require integration verification.
