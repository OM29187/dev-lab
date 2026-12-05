# Lambdas and functional interfaces

Lambdas let you pass **behaviour** around like data: "sort *this way*", "keep items that *match this*", "on success *do this*". Streams, `Comparator`, `Optional`, `CompletableFuture` and much of Spring depend on them.

## From anonymous class to lambda

```java
// Before Java 8: an anonymous class
Comparator<String> byLength = new Comparator<String>() {
    @Override
    public int compare(String a, String b) {
        return Integer.compare(a.length(), b.length());
    }
};

// Java 8+: a lambda: just the parameters and the body
Comparator<String> byLength2 = (a, b) -> Integer.compare(a.length(), b.length());
```

Lambda syntax:

```java
x -> x * 2                     // one parameter: no parentheses needed
(a, b) -> a + b                // several parameters
() -> "hello"                  // no parameters
(String s) -> s.length()       // explicit types (optional)
s -> {                         // several statements: braces and return
    String t = s.trim();
    return t.toUpperCase();
}
```

## Functional interfaces

A lambda needs a target type: an interface with **exactly one abstract method**, called a *functional interface*. `default` and `static` methods don't count.

```java
@FunctionalInterface           // optional, but the compiler then checks there's exactly one abstract method
interface Discount {
    double apply(double price);
}

Discount festive = price -> price * 0.9;
festive.apply(1000);   // 900.0
```

You rarely need your own, because `java.util.function` has them:

| Interface | Method | Shape | Example |
|---|---|---|---|
| `Function<T, R>` | `R apply(T t)` | T → R | `String::length` |
| `BiFunction<T, U, R>` | `R apply(T t, U u)` | (T, U) → R | `(a, b) -> a + b` |
| `UnaryOperator<T>` | `T apply(T t)` | T → T | `String::trim` |
| `BinaryOperator<T>` | `T apply(T a, T b)` | (T, T) → T | `Integer::sum` |
| `Predicate<T>` | `boolean test(T t)` | T → boolean | `String::isEmpty` |
| `Consumer<T>` | `void accept(T t)` | T → nothing | `System.out::println` |
| `Supplier<T>` | `T get()` | nothing → T | `ArrayList::new` |

There are also primitive versions, like `IntPredicate`, `IntFunction` and `ToIntFunction`, which avoid boxing `int` into `Integer`.

> **Interview:** "What's a functional interface? Name some." One abstract method. `Runnable`, `Callable`, `Comparator`, plus everything in `java.util.function`. Bonus point: `Comparator` also declares `equals`, but that doesn't count, because it's already a public method of `Object`.

## Method references

When a lambda only calls one existing method, a method reference is shorter:

| Kind | Method reference | Same as the lambda |
|---|---|---|
| Static method | `Integer::parseInt` | `s -> Integer.parseInt(s)` |
| Instance method of a particular object | `System.out::println` | `x -> System.out.println(x)` |
| Instance method of the parameter | `String::toUpperCase` | `s -> s.toUpperCase()` |
| Constructor | `ArrayList::new` | `() -> new ArrayList<>()` |

## Capturing variables: "effectively final"

A lambda can use local variables from the enclosing method, but only if they're never reassigned (**effectively final**):

```java
int minAge = 18;
Predicate<User> adult = u -> u.age() >= minAge;   // OK
minAge = 21;                                       // now the lambda line doesn't compile
```

Why? The lambda may run later, possibly on another thread, so it gets a **copy** of the value. If Java allowed changes, the copy and the variable could disagree. Fields and array contents *can* be changed, which is how people work around it (`int[] count = {0};`), but it's usually a design smell.

> **Note:** Inside a lambda, `this` means the enclosing object. Inside an anonymous class, `this` means the anonymous class instance. A lambda isn't a new scope for variable names either: you can't declare a parameter with the same name as a local variable.

## Higher-order functions

A **higher-order function** takes a function as an argument or returns one.

```java
static <T> List<T> keep(List<T> items, Predicate<T> rule) {     // takes a function
    List<T> result = new ArrayList<>();
    for (T item : items) {
        if (rule.test(item)) result.add(item);
    }
    return result;
}

static Function<Double, Double> addTax(double rate) {           // returns a function
    return price -> price * (1 + rate);
}

Function<Double, Double> gst = addTax(0.18);
gst.apply(100.0);   // 118.0
```

## Function composition

Small functions can be combined into bigger ones:

```java
Function<Integer, Integer> plus2 = x -> x + 2;
Function<Integer, Integer> times3 = x -> x * 3;

plus2.andThen(times3).apply(1);   // (1 + 2) * 3 = 9   (this, then that)
plus2.compose(times3).apply(1);   // (1 * 3) + 2 = 5   (that, then this)

Predicate<String> notBlank = s -> !s.isBlank();
Predicate<String> shortText = s -> s.length() < 10;
Predicate<String> valid = notBlank.and(shortText);   // also: or(), negate(), Predicate.not(...)
```

You've already used composition: `Comparator.comparing(...).thenComparing(...)`.

## Pattern: strategies in a map

Instead of a long `if/else` or `switch` that picks behaviour, store the behaviour itself:

```java
Map<String, BinaryOperator<Integer>> ops = Map.of(
        "+", Integer::sum,
        "-", (a, b) -> a - b,
        "*", (a, b) -> a * b);

int result = ops.get("*").apply(6, 7);   // 42
```

This is the **Strategy pattern** without a class per strategy. Spring often does the same with beans: inject a `Map<String, PaymentHandler>` and pick the handler by key.

## Lambdas and checked exceptions

The built-in interfaces don't declare checked exceptions, so this doesn't compile:

```java
files.forEach(f -> Files.readString(f));   // IOException isn't handled
```

Options: catch it inside the lambda and wrap it in an unchecked exception (`UncheckedIOException`), or define your own functional interface that `throws Exception`.

> **Remember:** A lambda is an implementation of a functional interface's single method. Learn the shapes: Function (T→R), Predicate (T→boolean), Consumer (T→void), Supplier (()→T).
