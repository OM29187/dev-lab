# Collections and how HashMap works

You use `List` and `Map` every day in Spring Boot. Interviews check whether you know **which one to pick and why**.

## The big picture

| Interface | Ordered? | Duplicates? | Common implementations |
|---|---|---|---|
| `List` | Yes (by index) | Yes | `ArrayList`, `LinkedList` |
| `Set` | Depends | **No** | `HashSet` (no order), `LinkedHashSet` (insertion order), `TreeSet` (sorted) |
| `Map` | Depends | Keys unique | `HashMap`, `LinkedHashMap`, `TreeMap` |
| `Queue`/`Deque` | FIFO/LIFO | Yes | `ArrayDeque`, `PriorityQueue` |

## ArrayList vs LinkedList

| Operation | `ArrayList` (dynamic array) | `LinkedList` (doubly linked) |
|---|---|---|
| `get(i)` | **O(1)** | O(n) |
| add at end | O(1) amortised | O(1) |
| add/remove in the middle | O(n), shifts elements | O(1) once you're at the node, but finding it is O(n) |
| Memory | Compact | Extra 2 pointers per element |

> **Tip:** Use `ArrayList` almost always. For a queue or stack use `ArrayDeque`, not `LinkedList` and not the legacy `Stack` class.

## How HashMap works (asked in nearly every Java interview)

1. A `HashMap` holds an array of **buckets** (16 by default).
2. `put(key, value)` calls `key.hashCode()` and turns that into a bucket index.
3. If the bucket is empty, the entry goes there. If not (a **collision**), it's added to that bucket's list. From Java 8, a long list (8+ entries) becomes a **red-black tree**.
4. `get(key)` finds the bucket the same way, then uses `equals()` to pick the right entry.
5. When size > capacity × **load factor (0.75)**, the array doubles and entries are re-hashed.

Average `get`/`put`: **O(1)**. Worst case: O(log n) with tree buckets (O(n) before Java 8).

## The equals/hashCode contract

> **Remember:** If `a.equals(b)` then `a.hashCode() == b.hashCode()` **must** be true. The reverse isn't required: different objects may share a hash code.

If you override `equals` but not `hashCode`, two "equal" objects land in different buckets, so `HashSet` keeps duplicates and `HashMap.get` returns `null`.

```java
class Emp {
    final int id;
    Emp(int id) { this.id = id; }

    @Override public boolean equals(Object o) {
        return o instanceof Emp e && e.id == id;
    }
    @Override public int hashCode() { return Integer.hashCode(id); }
}
```

> **Tip:** With Java 16+, `record Emp(int id) {}` generates `equals`, `hashCode` and `toString` for you.

> **Warning:** Never change a field used in `hashCode` while the object is inside a `HashSet` or used as a `HashMap` key. It's then in the wrong bucket and you can't find it again.

## Useful Map methods

```java
Map<String, Integer> counts = new HashMap<>();
counts.put("a", 1);
counts.getOrDefault("z", 0);        // 0
counts.merge("a", 1, Integer::sum); // a -> 2
counts.putIfAbsent("b", 5);
counts.computeIfAbsent("list", k -> 0);
for (Map.Entry<String, Integer> e : counts.entrySet()) {
    System.out.println(e.getKey() + "=" + e.getValue());
}
```

## HashMap vs ConcurrentHashMap vs Hashtable

- `HashMap`: not thread-safe; allows one `null` key.
- `Hashtable`: legacy, synchronizes every method (slow); no nulls.
- `ConcurrentHashMap`: thread-safe with fine-grained locking; no nulls. **Use this when threads share a map.**

## Fail-fast iterators

Changing a collection while looping over it with for-each throws `ConcurrentModificationException`. Use `iterator.remove()` or `list.removeIf(x -> ...)`.
