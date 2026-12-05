# SELECT, WHERE and ORDER BY

Every exercise here runs against a small **HR database**: `employees`, `departments` and `projects`. Click **Show tables** in any exercise to see the columns, or explore freely in the Playground's SQL tab.

> **Note:** The lab runs SQL on SQLite, which is built into Node. Almost everything matches Oracle. Where they differ, this track says so. `NVL`, `NVL2` and `FROM dual` work here too.

## The shape of a query

```sql
SELECT name, salary            -- which columns
FROM employees                 -- which table
WHERE dept_id = 10             -- which rows
ORDER BY salary DESC;          -- in what order
```

## The order SQL actually runs in

You **write** `SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY`, but the database **runs** it as:

1. `FROM` (and joins): get the rows
2. `WHERE`: filter rows
3. `GROUP BY`: make groups
4. `HAVING`: filter groups
5. `SELECT`: compute columns and aliases
6. `ORDER BY`: sort
7. `FETCH FIRST` / `LIMIT`: cut the result

> **Interview:** This is why you **can't use a SELECT alias in WHERE**: WHERE runs before SELECT. You *can* use it in ORDER BY.

## Filtering with WHERE

```sql
WHERE salary > 90000 AND dept_id = 10
WHERE job_title IN ('Developer', 'QA Engineer')
WHERE salary BETWEEN 60000 AND 100000      -- inclusive at both ends
WHERE name LIKE 'A%'                        -- starts with A
WHERE email LIKE '%@corp.in'                -- ends with @corp.in
WHERE name LIKE '_r%'                       -- second letter is r
```

## NULL means "unknown"

`NULL` is not zero or an empty string. **Any comparison with NULL is unknown**, and unknown is not true, so the row is filtered out.

```sql
WHERE commission_pct = NULL      -- always returns NO rows
WHERE commission_pct IS NULL     -- correct
WHERE commission_pct IS NOT NULL -- correct
```

Replace NULL with a default:

```sql
SELECT name, NVL(commission_pct, 0) AS commission FROM employees;      -- Oracle
SELECT name, COALESCE(commission_pct, 0) AS commission FROM employees; -- standard SQL, works everywhere
```

> **Warning:** `salary + commission` is NULL whenever commission is NULL. Wrap nullable columns in `NVL`/`COALESCE` before doing arithmetic.

## Sorting and distinct values

```sql
SELECT DISTINCT job_title FROM employees ORDER BY job_title;
SELECT name, salary FROM employees ORDER BY salary DESC, name ASC;  -- ties broken by name
```

## Top N rows

| Oracle 12c+ | SQLite / MySQL / PostgreSQL |
|---|---|
| `FETCH FIRST 3 ROWS ONLY` | `LIMIT 3` |
| (old Oracle) `WHERE ROWNUM <= 3` | |

```sql
-- the 3 highest-paid employees (use LIMIT here in the lab)
SELECT name, salary FROM employees ORDER BY salary DESC LIMIT 3;
```

> **Tip:** Write SQL keywords in CAPITALS and put each clause on its own line. Your queries become much easier to read and debug.
