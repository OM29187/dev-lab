# GROUP BY, aggregates and HAVING

Reports like "employees per department" or "average salary by job" all use these. Interviews love the WHERE vs HAVING question.

## Aggregate functions

They collapse many rows into **one value**:

```sql
SELECT COUNT(*)              AS employees,
       COUNT(commission_pct) AS with_commission,
       SUM(salary)           AS total,
       AVG(salary)           AS average,
       MIN(hire_date)        AS first_hire,
       MAX(salary)           AS top_salary
FROM employees;
```

| Function | Counts NULLs? |
|---|---|
| `COUNT(*)` | **Yes**: counts rows |
| `COUNT(column)` | **No**: counts non-null values |
| `SUM`, `AVG`, `MIN`, `MAX` | Ignore NULLs |

> **Warning:** `AVG(commission_pct)` averages only the people *who have* a commission. If you want NULL to count as 0, use `AVG(NVL(commission_pct, 0))`.

## GROUP BY: one result row per group

```sql
SELECT dept_id, COUNT(*) AS headcount, AVG(salary) AS avg_salary
FROM employees
GROUP BY dept_id;
```

> **Remember:** Every column in SELECT must be **either in the GROUP BY or inside an aggregate**. Oracle raises `ORA-00979: not a GROUP BY expression` otherwise. SQLite is lenient and returns an arbitrary value, but don't rely on that.

## WHERE vs HAVING

| | `WHERE` | `HAVING` |
|---|---|---|
| Filters | individual **rows** | **groups** |
| Runs | before grouping | after grouping |
| Can use aggregates? | No | Yes |

```sql
SELECT dept_id, AVG(salary) AS avg_salary
FROM employees
WHERE job_title <> 'Intern'          -- 1. drop rows first
GROUP BY dept_id                     -- 2. group what's left
HAVING AVG(salary) > 100000          -- 3. keep only some groups
ORDER BY avg_salary DESC;
```

> **Tip:** Filter in `WHERE` whenever you can. Fewer rows to group means a faster query. Use `HAVING` only for conditions on aggregates.

## Grouping by several columns

```sql
SELECT dept_id, job_title, COUNT(*) AS cnt
FROM employees
GROUP BY dept_id, job_title;      -- one row per (dept, job) pair
```

## Rounding

```sql
SELECT dept_id, ROUND(AVG(salary), 2) AS avg_salary FROM employees GROUP BY dept_id;
```
