# Enums, records, Optional and method chaining

Four modern Java features you'll use in every Spring Boot project: enums for fixed sets of values, records for data carriers (DTOs), `Optional` for "maybe there's no value", and method chaining for builders.

## Enums: a fixed set of constants

```java
enum OrderStatus { NEW, PAID, SHIPPED, DELIVERED, CANCELLED }

OrderStatus s = OrderStatus.PAID;
if (s == OrderStatus.PAID) { ... }   // == is safe: each constant is a single object
```

Every enum gets these for free:

| Method | Example | Result |
|---|---|---|
| `values()` | `OrderStatus.values()` | an array of all constants, in declaration order |
| `valueOf(String)` | `OrderStatus.valueOf("PAID")` | `PAID`; throws `IllegalArgumentException` for unknown names (case-sensitive!) |
| `name()` | `s.name()` | `"PAID"` |
| `ordinal()` | `s.ordinal()` | `1`: the position, starting at 0 |
| `compareTo` | `NEW.compareTo(PAID)` | negative: compares ordinals |

### Enums can have fields, constructors and methods

```java
enum Plan {
    FREE(0, 1), PRO(499, 5), TEAM(1999, 50);   // constants call the constructor

    private final int pricePerMonth;
    private final int maxUsers;

    Plan(int pricePerMonth, int maxUsers) {     // always private
        this.pricePerMonth = pricePerMonth;
        this.maxUsers = maxUsers;
    }

    int yearlyPrice() { return pricePerMonth * 12; }
    boolean allows(int users) { return users <= maxUsers; }
}

Plan.PRO.yearlyPrice();   // 5988
```

A constant can even have its own body that overrides a method:

```java
enum Operation {
    ADD { int apply(int a, int b) { return a + b; } },
    MULTIPLY { int apply(int a, int b) { return a * b; } };

    abstract int apply(int a, int b);
}
```

> **Warning:** Never store `ordinal()` in a database. With JPA, use `@Enumerated(EnumType.STRING)`. The default, `ORDINAL`, saves 0, 1, 2…, so adding a constant in the middle silently changes the meaning of existing rows.

- `EnumMap<Plan, Integer>` and `EnumSet.of(PRO, TEAM)` are faster than `HashMap`/`HashSet` for enum keys.
- An enum with one constant (`enum Config { INSTANCE; }`) is the simplest thread-safe singleton.

> **Interview:** "Can an enum extend a class?" No: every enum already extends `java.lang.Enum`. It **can** implement interfaces.

## Records: data classes in one line (Java 16+)

```java
record UserDto(long id, String name, String email) { }
```

The compiler generates:

- `private final` fields and a constructor with all fields (the **canonical constructor**)
- accessors named like the fields: `dto.name()`, **not** `getName()`
- `equals`, `hashCode` and `toString` based on all fields: `UserDto[id=1, name=Asha, email=a@x.com]`

### Validation with a compact constructor

```java
record Range(int from, int to) {
    Range {                                    // no parameter list: it's the canonical constructor
        if (from > to) {
            throw new IllegalArgumentException("from > to: " + from + " > " + to);
        }
    }                                          // the fields are assigned automatically after this block

    int length() { return to - from; }         // you can add methods
    static Range of(int to) { return new Range(0, to); }  // and static factories
}
```

Rules: a record is implicitly `final`, can't extend another class (it can implement interfaces), and can't declare extra instance fields.

> **Note:** A record is only **shallowly** immutable. `record Team(List<String> members)` can still have its list changed. Use `members = List.copyOf(members);` in a compact constructor.

**Where to use them:** DTOs for request and response bodies, query results, map keys, values returned from methods. **Not for JPA entities**: Hibernate needs a no-arg constructor and mutable fields.

## Optional: "there may be no value"

`Optional<T>` is a box that holds either one value or nothing. A method returning `Optional` tells the caller: *you must handle the empty case*. Spring Data's `findById` returns one.

```java
Optional<User> found = repo.findById(42L);
Optional<String> some = Optional.of("x");          // throws NullPointerException if the value is null
Optional<String> maybe = Optional.ofNullable(s);   // empty if s is null
Optional<String> none = Optional.empty();
```

### Get the value out safely

```java
String name = found.map(User::getName).orElse("guest");
User user = found.orElseThrow(() -> new UserNotFoundException(42L));
found.ifPresent(u -> log.info("found {}", u));
found.ifPresentOrElse(u -> show(u), () -> showEmpty());
```

| Method | Does |
|---|---|
| `map(f)` | Transforms the value if present; empty stays empty |
| `flatMap(f)` | Like `map`, when `f` itself returns an `Optional` |
| `filter(p)` | Empties the box if the value doesn't match |
| `orElse(x)` | Value, or `x` |
| `orElseGet(() -> x)` | Value, or computes `x` **only when empty** |
| `orElseThrow()` | Value, or throws |

> **Warning:** `orElse(createDefault())` **always** calls `createDefault()`, even when the value is present, because Java evaluates the argument before calling `orElse`. If the default is expensive (a DB call, an object with side effects), use `orElseGet(() -> createDefault())`.

### Optional do's and don'ts

- ✅ Use it as a **return type** when "not found" is a normal result.
- ❌ Don't call `get()` without checking. Then you've just moved the `NullPointerException`.
- ❌ Don't write `if (opt.isPresent()) { x = opt.get(); }`. Use `map`, `orElse` or `ifPresent`.
- ❌ Don't use `Optional` for fields, method parameters or collections. Return an empty list instead of `Optional<List<…>>`.

## Method chaining and the Builder pattern

A method that returns `this` can be chained:

```java
String s = new StringBuilder().append("a").append(1).reverse().toString();
```

The **Builder** pattern uses chaining to create objects with many optional fields, without constructors that take 8 arguments:

```java
class Email {
    private final String to, subject, body;
    private final boolean urgent;

    private Email(Builder b) {
        this.to = b.to; this.subject = b.subject; this.body = b.body; this.urgent = b.urgent;
    }

    static Builder builder() { return new Builder(); }

    static class Builder {
        private String to, subject = "", body = "";
        private boolean urgent;

        Builder to(String to) { this.to = to; return this; }
        Builder subject(String s) { this.subject = s; return this; }
        Builder body(String b) { this.body = b; return this; }
        Builder urgent() { this.urgent = true; return this; }

        Email build() {
            if (to == null) throw new IllegalStateException("to is required");
            return new Email(this);
        }
    }
}

Email mail = Email.builder().to("hr@shop.com").subject("Offer").urgent().build();
```

Lombok's `@Builder` generates this class for you. It's worth knowing how it works underneath.

> **Remember:** Enums for fixed choices (stored as STRING). Records for immutable data. Optional only as a return type. Builders when a constructor would need many arguments.
