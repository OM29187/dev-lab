# JOINs

Real data lives in many tables. Joins put it back together. Most production SQL bugs come from choosing the wrong join.

## INNER JOIN: only matching rows

```sql
SELECT e.name, d.name AS department
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id;   -- JOIN means INNER JOIN
```

- `e` and `d` are **table aliases**. Use them, and always prefix columns. Both tables have a `name` column here.
- Neha has no department (NULL), so she **disappears**. Marketing has no employees, so it disappears too.

## LEFT JOIN: keep every row from the left table

```sql
SELECT d.name, e.name AS employee
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id;
```

Marketing now appears, with `employee` = NULL.

**Finding rows with no match** (anti-join):

```sql
SELECT d.name
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id
WHERE e.emp_id IS NULL;       -- departments with nobody in them
```

> **Warning:** Putting a condition on the *right* table in `WHERE` turns a LEFT JOIN back into an INNER JOIN, because NULL rows fail the condition. Put such conditions in the `ON` clause instead:
> `LEFT JOIN employees e ON e.dept_id = d.dept_id AND e.salary > 100000`

## Counting with LEFT JOIN

```sql
SELECT d.name, COUNT(e.emp_id) AS headcount   -- NOT COUNT(*)
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id
GROUP BY d.dept_id, d.name;
```

`COUNT(*)` would give Marketing **1** (the row of NULLs). `COUNT(e.emp_id)` correctly gives **0**.

## SELF JOIN: a table joined to itself

`manager_id` points to another row of `employees`:

```sql
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON m.emp_id = e.manager_id;
```

## Other joins

| Join | Returns |
|---|---|
| `INNER JOIN` | Only rows that match on both sides |
| `LEFT JOIN` | All left rows, plus matches (or NULLs) |
| `RIGHT JOIN` | All right rows, plus matches (rarely used: swap the tables and use LEFT) |
| `FULL OUTER JOIN` | All rows from both sides |
| `CROSS JOIN` | Every combination (rows × rows) |

> **Note:** Old Oracle code uses `WHERE e.dept_id = d.dept_id(+)` for outer joins. Recognise it, but write ANSI `LEFT JOIN` in new code.

> **Interview:** "Difference between INNER and LEFT JOIN?" Answer with an example: "An INNER JOIN of employees to departments drops employees without a department. A LEFT JOIN keeps them, with NULL department columns."
