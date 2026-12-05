# Arrays and the two-pointer pattern

Many array and string problems that look O(n²) can be solved in **O(n)** with two indexes moving cleverly. Once you can spot this pattern, a whole family of interview questions becomes easy.

## Array basics in Java

```java
int[] a = new int[5];           // [0, 0, 0, 0, 0], fixed size
int[] b = {4, 1, 3};
b.length;                       // 3 (a field, not a method)
Arrays.sort(b);                 // [1, 3, 4], O(n log n)
Arrays.toString(b);             // "[1, 3, 4]"
int[] c = Arrays.copyOf(b, 5);  // [1, 3, 4, 0, 0]
```

Accessing `a[i]` is O(1) because elements sit next to each other in memory: address = start + i × size.

## Pattern 1: pointers at opposite ends

Use this on a **sorted** array, or whenever you compare elements from both ends (palindromes, reversing).

**Problem:** in a sorted array, find two numbers that add up to `target`.

The brute force tries every pair: O(n²). Two pointers instead:

```java
int left = 0, right = arr.length - 1;
while (left < right) {
    int sum = arr[left] + arr[right];
    if (sum == target) return new int[]{left, right};
    if (sum < target) left++;   // need a bigger sum: move left forward
    else right--;               // need a smaller sum: move right back
}
```

**Why it works:** the array is sorted, so if the sum is too small, nothing paired with `arr[left]` can work (`arr[right]` is already the biggest). It's safe to drop `left`. Every step removes one candidate, giving **O(n)**.

## Pattern 2: slow and fast pointers (same direction)

Use this to **modify an array in place**: remove duplicates, move zeroes, filter.

- `fast` reads every element.
- `slow` marks where the next "kept" element goes.

```java
// Remove duplicates from a sorted array in place, return the new length.
int slow = 0;
for (int fast = 1; fast < arr.length; fast++) {
    if (arr[fast] != arr[slow]) {
        slow++;
        arr[slow] = arr[fast];
    }
}
return slow + 1;
```

O(n) time, O(1) extra space.

## Pattern 3: sliding window (a preview)

Two pointers marking a **window** `[left, right]` that grows and shrinks. Use it for "longest/shortest subarray or substring such that…".

```java
// Max sum of any k consecutive elements
int window = 0, best = Integer.MIN_VALUE;
for (int right = 0; right < arr.length; right++) {
    window += arr[right];
    if (right >= k) window -= arr[right - k];  // drop the element leaving the window
    if (right >= k - 1) best = Math.max(best, window);
}
```

## How to spot two pointers

| Clue in the question | Pattern |
|---|---|
| "sorted array", "pair", "sum to target" | Opposite ends |
| "in place", "O(1) extra space", "remove/move elements" | Slow and fast |
| "contiguous subarray/substring", "longest/shortest/at most k" | Sliding window |
| "palindrome", "reverse" | Opposite ends |

> **Interview:** Always state the brute force first ("Checking every pair is O(n²)"), then improve it ("Since it's sorted, I can use two pointers for O(n)"). That shows how you think.
