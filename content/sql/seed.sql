-- Sample HR database used by every SQL exercise and the SQL playground.
-- It is loaded fresh for every run, so INSERT/UPDATE/DELETE never break anything.
-- Runs on SQLite (built into Node), but the structure mirrors a typical Oracle HR schema.

CREATE TABLE departments (
    dept_id   INTEGER PRIMARY KEY,
    name      TEXT NOT NULL,
    location  TEXT
);

CREATE TABLE employees (
    emp_id          INTEGER PRIMARY KEY,
    name            TEXT NOT NULL,
    email           TEXT UNIQUE,
    job_title       TEXT,
    salary          INTEGER,
    commission_pct  REAL,
    hire_date       TEXT,       -- 'YYYY-MM-DD' (Oracle would use DATE)
    dept_id         INTEGER REFERENCES departments(dept_id),
    manager_id      INTEGER REFERENCES employees(emp_id)
);

CREATE TABLE projects (
    project_id  INTEGER PRIMARY KEY,
    name        TEXT NOT NULL,
    dept_id     INTEGER REFERENCES departments(dept_id),
    budget      INTEGER
);

-- Oracle's one-row DUAL table, so `SELECT 1 + 1 FROM dual` works here too.
CREATE TABLE dual (dummy TEXT);
INSERT INTO dual VALUES ('X');

INSERT INTO departments VALUES
    (10, 'Engineering', 'Bengaluru'),
    (20, 'Sales',       'Mumbai'),
    (30, 'HR',          'Pune'),
    (40, 'Finance',     'Mumbai'),
    (50, 'Marketing',   'Delhi');

INSERT INTO employees VALUES
    (1,  'Anita Rao',      'anita@corp.in',  'Director',            250000, NULL, '2015-04-01', 10, NULL),
    (2,  'Rahul Mehta',    'rahul@corp.in',  'Engineering Manager', 180000, NULL, '2017-06-15', 10, 1),
    (3,  'Priya Sharma',   'priya@corp.in',  'Senior Developer',    140000, NULL, '2018-09-01', 10, 2),
    (4,  'Arjun Nair',     'arjun@corp.in',  'Developer',            95000, NULL, '2021-01-10', 10, 2),
    (5,  'Sneha Iyer',     'sneha@corp.in',  'Developer',            90000, NULL, '2022-03-21', 10, 2),
    (6,  'Vikram Singh',   'vikram@corp.in', 'QA Engineer',          75000, NULL, '2020-07-07', 10, 2),
    (7,  'Kavya Reddy',    'kavya@corp.in',  'Sales Manager',       150000, 0.10, '2016-11-30', 20, 1),
    (8,  'Rohan Gupta',    'rohan@corp.in',  'Sales Executive',      60000, 0.05, '2023-02-14', 20, 7),
    (9,  'Meera Joshi',    'meera@corp.in',  'Sales Executive',      65000, 0.05, '2021-08-19', 20, 7),
    (10, 'Sanjay Patel',   'sanjay@corp.in', 'HR Manager',          110000, NULL, '2019-05-05', 30, 1),
    (11, 'Divya Menon',    'divya@corp.in',  'HR Executive',         55000, NULL, '2024-01-08', 30, 10),
    (12, 'Karan Malhotra', 'karan@corp.in',  'Accountant',           85000, NULL, '2020-10-12', 40, 1),
    (13, 'Neha Kapoor',    'neha@corp.in',   'Intern',               25000, NULL, '2025-06-01', NULL, 2),
    (14, 'Aditya Kumar',   'aditya@corp.in', 'Developer',            95000, NULL, '2023-09-11', 10, 2);

INSERT INTO projects VALUES
    (1, 'Payments Revamp', 10, 500000),
    (2, 'Mobile App',      10, 800000),
    (3, 'CRM Rollout',     20, 300000),
    (4, 'Hiring Portal',   30, 150000),
    (5, 'Brand Refresh',   50, 200000);
