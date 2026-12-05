# Strings, immutability and the String pool

`String` is the most used class in Java and the most asked about in interviews.

## Strings are immutable

Once a `String` object is created, its characters **never change**. Methods like `toUpperCase()`, `concat()` and `replace()` return a **new** String.

```java
String s = "hello";
s.toUpperCase();          // creates "HELLO" and throws it away
System.out.println(s);    // hello
s = s.toUpperCase();      // now s points to the new object
System.out.println(s);    // HELLO
```

**Why immutable?**

1. **Safety:** Strings are used as `HashMap` keys, file paths and DB URLs. Nobody can change them behind your back.
2. **Thread safety:** immutable objects can be shared between threads freely.
3. **String pool:** sharing is only safe because nobody can modify the shared object.
4. **Hash caching:** `hashCode()` is computed once and cached.

## The String pool

String **literals** are stored once in a special area of the heap called the *String pool*.

```java
String a = "java";             // goes to the pool
String b = "java";             // reuses the same pooled object
String c = new String("java"); // forces a NEW object on the heap

System.out.println(a == b);          // true: same pooled object
System.out.println(a == c);          // false: different objects
System.out.println(a == c.intern()); // true: intern() returns the pooled one
System.out.println(a.equals(c));     // true: same content
```

> **Interview:** "How many objects does `new String("java")` create?" Up to **two**: the literal `"java"` in the pool (if it's not already there), plus a new object on the heap.

## String concatenation in loops is slow

Each `+` on Strings builds a new String. In a loop that's a new object every time, so the loop is O(n²) in total characters.

```java
String out = "";
for (int i = 0; i < 5; i++) {
    out += i;               // creates a new String each time
}
```

Use `StringBuilder`, which is **mutable**:

```java
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 5; i++) {
    sb.append(i);           // modifies the same buffer
}
String out = sb.toString(); // "01234"
```

| | `String` | `StringBuilder` | `StringBuffer` |
|---|---|---|---|
| Mutable? | No | Yes | Yes |
| Thread-safe? | Yes (immutable) | No | Yes (synchronized) |
| Speed | Slow when concatenating in a loop | Fastest | Slower than StringBuilder |

> **Tip:** Use `StringBuilder` by default. `StringBuffer` is legacy and you will almost never need it.

## Everyday String methods

```java
String s = "  Hello, World  ";
s.trim();                // "Hello, World"
s.strip();               // like trim() but Unicode-aware (Java 11+)
s.length();              // 16
s.charAt(2);             // 'H'
s.indexOf("World");      // 9
s.substring(2, 7);       // "Hello"  (end index is exclusive)
s.contains("World");     // true
s.split(",");            // ["  Hello", " World  "]
s.isBlank();             // false (Java 11+)
String.join("-", "a", "b", "c"); // "a-b-c"
"abc".toCharArray();     // ['a', 'b', 'c']
```

> **Warning:** Calling `.equals()` on a null String throws `NullPointerException`. Write `"admin".equals(role)` instead of `role.equals("admin")` when `role` can be null.
