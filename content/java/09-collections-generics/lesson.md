# Collections part 2: generics, sets, queues, sorting

The first collections lesson covered `List`, `HashMap` internals and fail-fast iterators. This one covers the rest of what you're expected to know: generics, the other collection types, and sorting with `Comparator`.

## Generics: type safety at compile time

```java
List names = new ArrayList();          // raw type: anything goes
names.add(42);
String s = (String) names.get(0);      // ClassCastException at runtime

List<String> safe = new ArrayList<>();  // generic: the compiler checks every add
safe.add(42);                           // compile error, caught early
```

### Writing your own generic class and method

```java
class Pair<A, B> {
    private final A first;
    private final B second;
    Pair(A first, B second) { this.first = first; this.second = second; }
    A first() { return first; }
    B second() { return second; }
}

static <T> T firstOrDefault(List<T> list, T fallback) {   // <T> before the return type
    return list.isEmpty() ? fallback : list.get(0);
}
```

**Bounded types** restrict what `T` can be:

```java
static <T extends Comparable<T>> T max(List<T> items) {   // T must be comparable
    T best = items.get(0);
    for (T item : items) {
        if (item.compareTo(best) > 0) best = item;
    }
    return best;
}
```

### Wildcards and PECS

`List<Integer>` is **not** a `List<Number>`, even though `Integer` is a `Number`. If it were, you could add a `Double` to a list of integers. Wildcards make methods flexible:

| Wildcard | Means | You can |
|---|---|---|
| `List<? extends Number>` | a list of *some* subtype of Number | **read** items as `Number`, but not add |
| `List<? super Integer>` | a list of Integer or a supertype | **add** `Integer`s, but reading gives `Object` |
| `List<?>` | a list of anything | read as `Object` |

**PECS: Producer `extends`, Consumer `super`.** If the collection *gives* you items, use `extends`. If it *receives* items, use `super`.

```java
static double sum(List<? extends Number> nums) { ... }     // works for List<Integer>, List<Double>
static void fill(List<? super Integer> out) { out.add(1); } // works for List<Integer>, List<Number>, List<Object>
```

### Type erasure

Generics exist only at compile time. The compiler checks the types, then **erases** them: at runtime a `List<String>` is just a `List`. Consequences:

- No primitives: `List<int>` doesn't compile. Use `List<Integer>` (autoboxing).
- You can't write `new T()`, `new T[10]` or `obj instanceof List<String>`.
- `void f(List<String>)` and `void f(List<Integer>)` can't be overloads: they erase to the same signature.

## The `Set` family

| | Order | `add` / `contains` | Allows `null` |
|---|---|---|---|
| `HashSet` | none | O(1) | one |
| `LinkedHashSet` | insertion order | O(1) | one |
| `TreeSet` | sorted | O(log n) | no |

A `HashSet` is a `HashMap` underneath: your elements are the keys. That's why your elements need correct `equals` and `hashCode`.

`TreeSet` (and `TreeMap`) can answer "nearest" questions: `first()`, `last()`, `floor(x)` (≤ x), `ceiling(x)` (≥ x), `headSet`, `tailSet`.

## Queue, Deque and Stack

| Operation | Throws if it fails | Returns a special value |
|---|---|---|
| Insert | `add(e)` | `offer(e)` → `false` |
| Remove the head | `remove()` | `poll()` → `null` |
| Look at the head | `element()` | `peek()` → `null` |

`ArrayDeque` is a double-ended queue. It's the right choice for **both** stacks and queues:

```java
Deque<Integer> stack = new ArrayDeque<>();
stack.push(1); stack.push(2);
stack.pop();        // 2: last in, first out

Deque<Integer> queue = new ArrayDeque<>();
queue.offer(1); queue.offer(2);
queue.poll();       // 1: first in, first out
```

> **Interview:** "Why not `java.util.Stack`?" `Stack` extends `Vector`, so every method is `synchronized` (slow for single-threaded code), and it inherits methods like `get(index)` that break the stack idea. The Javadoc itself recommends `ArrayDeque`.

### PriorityQueue: always gives you the smallest

```java
PriorityQueue<Integer> minHeap = new PriorityQueue<>();
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Comparator.reverseOrder());
minHeap.addAll(List.of(5, 1, 4));
minHeap.poll();     // 1
```

It's a binary heap: `offer` and `poll` are O(log n), `peek` is O(1). Iterating or printing it does **not** give sorted order; only repeated `poll` does. It's used for "top K" problems, scheduling, and Dijkstra.

## Iterating and removing safely

```java
for (String s : list) {
    if (s.isEmpty()) list.remove(s);    // ConcurrentModificationException
}

Iterator<String> it = list.iterator();
while (it.hasNext()) {
    if (it.next().isEmpty()) it.remove();   // safe
}

list.removeIf(String::isEmpty);             // safe, and shortest (Java 8+)
```

## Comparable vs Comparator

| | `Comparable<T>` | `Comparator<T>` |
|---|---|---|
| Method | `compareTo(T other)` | `compare(T a, T b)` |
| Lives in | the class itself | a separate object or lambda |
| How many | one "natural order" | as many as you like |
| Used by | `Collections.sort(list)`, `TreeSet` | `list.sort(cmp)`, `new TreeSet<>(cmp)` |

The rule for both: return **negative** if the first comes before the second, **zero** if equal, **positive** if after.

```java
record Employee(String name, String dept, int salary) { }

employees.sort(Comparator.comparing(Employee::dept)                 // dept A→Z
        .thenComparing(Employee::salary, Comparator.reverseOrder()) // then salary high→low
        .thenComparing(Employee::name));                            // then name A→Z
```

> **Warning:** Don't write `return a.salary - b.salary;` in a comparator. With big or negative numbers the subtraction can overflow and give the wrong sign. Use `Integer.compare(a.salary, b.salary)` or `Comparator.comparingInt`.

## Immutable and fixed-size lists

| Created with | `set(i, x)` | `add` / `remove` | `null` allowed |
|---|---|---|---|
| `new ArrayList<>(…)` | ✅ | ✅ | ✅ |
| `Arrays.asList(…)` | ✅ (writes through to the array) | ❌ `UnsupportedOperationException` | ✅ |
| `List.of(…)` / `List.copyOf(…)` | ❌ | ❌ | ❌ `NullPointerException` |
| `Collections.unmodifiableList(x)` | ❌ | ❌ | a read-only **view**: changes to `x` still show through |

> **Remember:** `ArrayDeque` for stacks and queues, `PriorityQueue` for "smallest/largest first", `TreeMap`/`TreeSet` for sorted data and nearest-value lookups, `LinkedHashMap`/`LinkedHashSet` to keep insertion order.
