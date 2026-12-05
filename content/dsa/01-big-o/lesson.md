# Big-O: how fast is your code?

Big-O describes **how the running time (or memory) grows as the input grows**. Interviewers ask "What's the complexity?" after **every** coding answer, so this lesson comes first.

## The idea

We count the number of basic steps for an input of size `n`, then keep only the fastest-growing term and drop constants.

- `3n + 5` becomes **O(n)**
- `n² + 100n` becomes **O(n²)**
- `500` becomes **O(1)**

## Common complexities, fastest to slowest

| Big-O | Name | Example | n = 1,000,000 |
|---|---|---|---|
| O(1) | Constant | `arr[i]`, `map.get(k)` | 1 step |
| O(log n) | Logarithmic | binary search | ~20 steps |
| O(n) | Linear | one loop over the array | 1 million |
| O(n log n) | Linearithmic | `Arrays.sort`, merge sort | ~20 million |
| O(n²) | Quadratic | two nested loops | 10¹²: **too slow** |
| O(2ⁿ) | Exponential | all subsets, naive recursion | impossible |

> **Tip:** A modern machine does roughly **10⁸ simple operations per second**. If n = 10⁵, an O(n²) solution (10¹⁰) will time out; you need O(n log n) or better.

## Reading complexity from code

```java
// O(n): one pass
for (int i = 0; i < n; i++) sum += arr[i];

// O(n²): loop inside a loop, both depend on n
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++)
        count++;

// O(n + m): two separate loops add up, they don't multiply
for (int x : a) ...
for (int y : b) ...

// O(log n): the problem halves each step
while (n > 1) n = n / 2;
```

## Hidden costs in Java

These look like one line but are not O(1):

| Code | Cost |
|---|---|
| `list.contains(x)` on an `ArrayList` | O(n) |
| `set.contains(x)` on a `HashSet` | O(1) average |
| `list.remove(0)` on an `ArrayList` | O(n): shifts every element |
| `s1 + s2` in a loop | O(length) each time |
| `Arrays.sort(arr)` | O(n log n) |
| `str.substring(...)` | O(length): copies characters |

> **Warning:** Calling `list.contains()` inside a loop turns an O(n) idea into O(n²). Switching to a `HashSet` is the most common optimisation in interviews.

## Space complexity

The same idea applied to **extra memory**. Creating a new array of size n is O(n) space; using a few variables is O(1). Recursion uses stack space equal to its depth.

> **Interview:** After solving, say it out loud: "This is **O(n) time and O(1) extra space**, because I loop once and only keep two variables." Interviewers love this.
