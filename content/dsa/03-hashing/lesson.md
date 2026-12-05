# Hashing: trade memory for speed

The most useful trick in coding interviews: **remember what you've already seen** in a `HashMap` or `HashSet`, so you never have to search for it again.

## The core idea

Searching an array is O(n). Looking up a key in a `HashSet`/`HashMap` is **O(1) on average**. So:

> **Remember:** If your solution has an inner loop that *searches* for something, ask: "Can I store what I've seen in a HashMap and look it up instead?" That usually turns O(n²) into O(n).

## Example: Two Sum (unsorted)

Find two indexes whose values add up to `target`.

**Brute force, O(n²):** check every pair.

**With a HashMap, O(n):** for each number, the partner we need is `target - num`. Have we already seen it?

```java
Map<Integer, Integer> seen = new HashMap<>();   // value -> index
for (int i = 0; i < nums.length; i++) {
    int need = target - nums[i];
    if (seen.containsKey(need)) {
        return new int[]{seen.get(need), i};
    }
    seen.put(nums[i], i);
}
```

We trade O(n) extra memory for a big speed-up. That trade-off is worth saying out loud in interviews.

## Three hashing patterns

| Pattern | Use a | Typical problems |
|---|---|---|
| **Seen before?** | `HashSet` | contains duplicate, first repeated element, intersection of arrays |
| **Count things** | `HashMap<X, Integer>` | anagrams, first unique character, top-k frequent, majority element |
| **Find a partner** | `HashMap<value, index>` | Two Sum, pairs with difference k, subarray sum equals k |

### Counting characters

For lowercase letters only, an `int[26]` is faster than a map:

```java
int[] freq = new int[26];
for (char c : s.toCharArray()) freq[c - 'a']++;
```

### Grouping

Use a computed key to group items, for example sorted letters for anagrams:

```java
Map<String, List<String>> groups = new HashMap<>();
for (String w : words) {
    char[] cs = w.toCharArray();
    Arrays.sort(cs);
    groups.computeIfAbsent(new String(cs), k -> new ArrayList<>()).add(w);
}
```

## Costs to remember

- Average O(1), but each operation costs more than an array access (hashing, boxing `int` into `Integer`).
- Extra memory: O(n).
- `HashMap` iteration order is **not** guaranteed. Don't rely on it in output.

> **Interview:** The phrase to practise: "I'll use a HashMap to store each value's index as I go. That brings it from O(n²) to O(n) time, at the cost of O(n) space."
