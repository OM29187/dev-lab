# Java basics: types, casting, operators, loops and arrays

These are the small rules that interviewers use for "tricky" output questions. Each one takes a minute to learn, and each one costs you a round if you guess.

## How a Java program runs

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello");
    }
}
```

1. `javac Main.java` **compiles** your source into **bytecode** (`Main.class`).
2. `java Main` starts the **JVM**, which loads the class and runs `main`.
3. The JVM interprets the bytecode, and the **JIT compiler** turns hot code into native machine code while it runs.

Since Java 11 you can run a single file directly: `java Main.java` (this is what Dev Lab does).

| Term | What it is |
|---|---|
| **JVM** | The program that runs bytecode. One per OS, which is why Java is "write once, run anywhere". |
| **JRE** | JVM + the standard libraries: enough to *run* Java. |
| **JDK** | JRE + tools like `javac`, `jar` and `jshell`: what developers install. |

> **Interview:** "Why is `main` `public static void`?" `public` so the JVM can call it from outside, `static` so it can be called without creating an object, `void` because it returns nothing to the JVM (use `System.exit(code)` for an exit code).

## The 8 primitive types

| Type | Size | Range / notes | Default (fields) |
|---|---|---|---|
| `byte` | 8 bit | -128 to 127 | `0` |
| `short` | 16 bit | -32,768 to 32,767 | `0` |
| `int` | 32 bit | about ±2.1 billion | `0` |
| `long` | 64 bit | about ±9.2 × 10¹⁸, write `10L` | `0L` |
| `float` | 32 bit | ~7 digits, write `1.5f` | `0.0f` |
| `double` | 64 bit | ~15 digits, the default for decimals | `0.0` |
| `char` | 16 bit | one UTF-16 character, `'A'`, also a number (65) | `'\u0000'` |
| `boolean` | — | `true` / `false` | `false` |

A trick to remember them: **4 whole-number types, 2 decimal types, char, boolean**.

## Type casting

**Widening** (small to big) is automatic and safe:

```java
int i = 100;
long l = i;      // fine
double d = l;    // fine: 100.0
```

**Narrowing** (big to small) needs an explicit cast, and you may lose data:

```java
double price = 9.99;
int whole = (int) price;      // 9: the decimals are cut off, not rounded
int big = 130;
byte b = (byte) big;          // -126: the value wraps around
```

### Integer division

```java
System.out.println(7 / 2);      // 3   (int / int = int, the .5 is dropped)
System.out.println(7 / 2.0);    // 3.5 (one double makes the whole result double)
System.out.println((double) 7 / 2); // 3.5
System.out.println((double) (7 / 2)); // 3.0: the division already happened as int
```

### `char` is a number

```java
char c = 'a';
System.out.println(c + 1);         // 98: char + int = int
System.out.println((char) (c + 1)); // b
System.out.println('a' + 'b');     // 195, not "ab"
System.out.println("" + 'a' + 'b'); // ab: once a String is involved, + means join
```

### Compound assignment hides a cast

```java
byte b = 10;
b = b + 5;   // compile error: b + 5 is an int
b += 5;      // OK: += casts back to byte for you
```

## Integer overflow

An `int` silently wraps around when it goes past its maximum. No exception is thrown.

```java
int max = Integer.MAX_VALUE;   // 2147483647
System.out.println(max + 1);   // -2147483648
```

> **Warning:** The classic binary-search bug is `int mid = (low + high) / 2;`. For large indexes `low + high` overflows. Write `int mid = low + (high - low) / 2;`.

Use `long` when values can get big (sums, products, money in paise/cents), or `Math.addExact(a, b)`, which throws an exception instead of wrapping.

## Operators worth knowing

```java
int i = 5;
int a = i++;   // a = 5, then i becomes 6 (use, then increment)
int b = ++i;   // i becomes 7, then b = 7 (increment, then use)

System.out.println(-7 % 3);   // -1: the sign follows the left side
System.out.println(0.1 + 0.2); // 0.30000000000000004
```

- `&&` and `||` **short-circuit**: in `user != null && user.isActive()`, the right side only runs when the left is true. That's how you avoid a `NullPointerException`.
- The ternary operator: `String label = age >= 18 ? "adult" : "minor";`

> **Tip:** Never use `double` for money. `0.1 + 0.2` isn't exactly `0.3`. Use `BigDecimal` (or store whole paise/cents in a `long`).

### Useful `Math` methods

| Call | Result | Note |
|---|---|---|
| `Math.max(3, 8)` / `Math.min` | `8` | |
| `Math.abs(-4)` | `4` | |
| `Math.pow(2, 10)` | `1024.0` | returns a `double` |
| `Math.sqrt(16)` | `4.0` | |
| `Math.round(2.5)` / `Math.round(-2.5)` | `3` / `-2` | rounds half **up** (towards positive) |
| `Math.floor(2.7)` / `Math.ceil(2.1)` | `2.0` / `3.0` | |

## Conditionals and switch

```java
if (score >= 90) {
    grade = "A";
} else if (score >= 75) {
    grade = "B";
} else {
    grade = "C";
}
```

The **classic switch** falls through to the next case until it hits `break`:

```java
switch (day) {
    case 1:
        System.out.println("Mon");
    case 2:
        System.out.println("Tue");   // also runs when day == 1!
        break;
    default:
        System.out.println("Other");
}
```

The **arrow switch** (Java 14+) never falls through, and it can return a value:

```java
String type = switch (day) {
    case 6, 7 -> "Weekend";
    case 1, 2, 3, 4, 5 -> "Weekday";
    default -> throw new IllegalArgumentException("bad day: " + day);
};
```

You can switch on `int`, `char`, `String`, enums (and, since Java 21, on types with pattern matching). Not on `long`, `double` or `boolean`.

## Loops

```java
for (int i = 0; i < 5; i++) { ... }        // when you know the count or need the index
for (int n : nums) { ... }                   // enhanced for: read every element
while (left < right) { ... }                 // when you loop until a condition
do { ... } while (input.isBlank());          // runs at least once
```

- `break` leaves the loop. `continue` skips to the next iteration.
- A **labeled break** leaves an outer loop:

```java
outer:
for (int r = 0; r < grid.length; r++) {
    for (int c = 0; c < grid[r].length; c++) {
        if (grid[r][c] == target) {
            System.out.println("found at " + r + "," + c);
            break outer;
        }
    }
}
```

> **Warning:** The enhanced for gives you a **copy** of each element. `for (int n : nums) n = 0;` does not change the array. Use an index loop to modify elements.

## Arrays

```java
int[] nums = new int[5];          // [0, 0, 0, 0, 0]: elements get default values
int[] primes = {2, 3, 5, 7};
String[] names = new String[3];   // [null, null, null]
int[][] grid = new int[3][4];     // 3 rows, 4 columns

System.out.println(primes.length);          // 4: a field, no ()
System.out.println(Arrays.toString(primes)); // [2, 3, 5, 7]
System.out.println(primes);                  // something like [I@1b6d3586 (type + hash), not the values
```

- An array has a **fixed size**. Need to grow? Use `ArrayList`.
- Valid indexes are `0` to `length - 1`. `primes[4]` throws `ArrayIndexOutOfBoundsException`.
- Helpers in `java.util.Arrays`: `sort`, `fill`, `copyOf`, `equals`, `asList`, `stream`.

> **Interview:** `length` (arrays, a field), `length()` (String, a method), `size()` (collections, a method). Mixing them up in a live coding round looks bad, so practise until it's automatic.

## Scope

A variable exists only inside the `{ }` block where it's declared.

```java
for (int i = 0; i < 3; i++) {
    int square = i * i;
}
System.out.println(i);       // compile error: i is out of scope
```

- Local variables must be assigned before use (no defaults, unlike fields).
- You can't declare a local variable with the same name as another local in an enclosing block.
- A local variable or parameter with the same name as a field **shadows** the field. That's why constructors use `this.name = name;`.

> **Remember:** Most "tricky output" questions are one of: integer division, int overflow, `char` arithmetic, `i++` vs `++i`, switch fall-through, or `==` on objects. Check for each of these when you read code.
