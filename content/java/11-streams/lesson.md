# The Stream API

Streams let you describe **what** you want from a collection ("the names of IT employees earning over 80k, sorted") instead of writing the loop yourself. Interviewers often ask for the same problem twice: once with loops, once with streams.

## The shape of every stream

```java
List<String> result = employees.stream()          // 1. source
        .filter(e -> e.dept().equals("IT"))       // 2. intermediate operations (0 or more)
        .map(Employee::name)
        .sorted()
        .toList();                                // 3. one terminal operation
```

- **Intermediate** operations (`filter`, `map`, `sorted`, …) return a new stream. They are **lazy**: nothing runs yet.
- The **terminal** operation (`toList`, `collect`, `count`, `forEach`, …) starts the work and produces a result.
- A stream can be used **once**. Calling a second terminal operation throws `IllegalStateException`.
- Streams **don't change** the source collection.

## Laziness: elements flow one at a time

```java
Stream.of("a", "bb", "ccc", "dddd")
        .filter(s -> { System.out.println("filter " + s); return s.length() > 1; })
        .map(s -> { System.out.println("map " + s); return s.toUpperCase(); })
        .findFirst();
// filter a, filter bb, map bb, then stop: "ccc" and "dddd" are never touched
```

Each element goes through the **whole pipeline** before the next one starts, and **short-circuiting** operations (`findFirst`, `anyMatch`, `limit`) stop as soon as they have an answer.

## Intermediate operations

| Operation | Does | Example |
|---|---|---|
| `filter(pred)` | keep matching elements | `.filter(e -> e.salary() > 50000)` |
| `map(f)` | transform each element | `.map(Employee::name)` |
| `flatMap(f)` | each element → a stream, then flatten | `.flatMap(order -> order.items().stream())` |
| `distinct()` | remove duplicates (uses `equals`) | |
| `sorted()` / `sorted(cmp)` | sort | `.sorted(Comparator.comparing(Employee::salary).reversed())` |
| `limit(n)` / `skip(n)` | first n / skip n | paging: `.skip(page * size).limit(size)` |
| `peek(action)` | look at each element (debugging) | |
| `mapToInt(f)` | to an `IntStream` (no boxing) | `.mapToInt(Employee::salary)` |

## Terminal operations

| Operation | Returns |
|---|---|
| `toList()` (Java 16+) | an **unmodifiable** `List` |
| `collect(Collectors.…)` | lists, sets, maps, strings, groups |
| `count()` | `long` |
| `forEach(action)` | nothing |
| `anyMatch` / `allMatch` / `noneMatch` | `boolean` |
| `findFirst()` / `findAny()` | `Optional<T>` |
| `min(cmp)` / `max(cmp)` | `Optional<T>` |
| `reduce(identity, op)` | one combined value, e.g. `reduce(0, Integer::sum)` |
| `IntStream`: `sum()`, `average()`, `max()` | `int`, `OptionalDouble`, `OptionalInt` |

## Collectors

```java
import static java.util.stream.Collectors.*;

// a list per department
Map<String, List<Employee>> byDept = emps.stream().collect(groupingBy(Employee::dept));

// how many per department
Map<String, Long> countByDept = emps.stream().collect(groupingBy(Employee::dept, counting()));

// average salary per department, sorted by department name (TreeMap)
Map<String, Double> avg = emps.stream()
        .collect(groupingBy(Employee::dept, TreeMap::new, averagingInt(Employee::salary)));

// names per department
Map<String, List<String>> names = emps.stream()
        .collect(groupingBy(Employee::dept, mapping(Employee::name, toList())));

// two groups: true / false
Map<Boolean, List<Employee>> rich = emps.stream().collect(partitioningBy(e -> e.salary() > 100000));

// id -> employee
Map<Long, Employee> byId = emps.stream().collect(toMap(Employee::id, e -> e));

// "Asha, Ravi, Zoya"
String csv = emps.stream().map(Employee::name).collect(joining(", "));
```

> **Warning:** `toMap` throws `IllegalStateException: Duplicate key` when two elements map to the same key. Pass a merge function to decide which one wins: `toMap(Employee::dept, Employee::salary, Integer::max)`.

## Classic interview questions with streams

```java
// Second highest distinct salary
Optional<Integer> second = emps.stream().map(Employee::salary).distinct()
        .sorted(Comparator.reverseOrder()).skip(1).findFirst();

// Highest-paid employee per department
Map<String, Optional<Employee>> top = emps.stream()
        .collect(groupingBy(Employee::dept, maxBy(Comparator.comparingInt(Employee::salary))));

// Character frequency, in order of first appearance
Map<Character, Long> freq = "banana".chars().mapToObj(c -> (char) c)
        .collect(groupingBy(c -> c, LinkedHashMap::new, counting()));   // {b=1, a=3, n=2}

// Duplicates in a list
Set<Integer> seen = new HashSet<>();
Set<Integer> dups = nums.stream().filter(n -> !seen.add(n)).collect(toSet());
```

> **Note:** The duplicates trick changes `seen` from inside the stream: a **side effect**. It works on a sequential stream, and interviewers accept it, but say out loud that it's not safe with `parallel()`. The pure version is `groupingBy(n -> n, counting())`, then keep the entries with a count > 1.

## Primitive streams

```java
IntStream.range(0, 5)              // 0 1 2 3 4   (rangeClosed(1, 5) → 1..5)
int total = emps.stream().mapToInt(Employee::salary).sum();
OptionalDouble avg = IntStream.of(1, 2, 3).average();
List<Integer> boxed = IntStream.range(0, 3).boxed().toList();
```

`IntStream`, `LongStream` and `DoubleStream` avoid creating an `Integer` object for every number, and they have `sum`, `average` and `summaryStatistics`.

## When not to use streams

- When you need to **modify** variables outside the stream, `break` out early with complex conditions, or handle checked exceptions: a loop is clearer.
- Deep chains with nested `groupingBy` can be harder to read than a loop with a `Map`. Readability wins.
- **`parallel()`** isn't free speed: it uses the shared ForkJoinPool, it only helps with large CPU-heavy work, and it breaks code that has side effects or depends on order. In web apps (Spring), you rarely want it.

> **Remember:** Source → lazy intermediate operations → one terminal operation. No side effects in lambdas. Use `groupingBy` for anything that sounds like SQL `GROUP BY`.
