# Exceptions

Good error handling is what separates "it works on my machine" from production code. It's also linked to a classic Spring question about `@Transactional` rollback.

## The hierarchy

```
Throwable
├── Error                  (JVM problems: OutOfMemoryError, StackOverflowError — don't catch)
└── Exception
    ├── IOException, SQLException, ...     ← checked
    └── RuntimeException                    ← unchecked
        ├── NullPointerException
        ├── IllegalArgumentException
        ├── IndexOutOfBoundsException
        └── ...
```

| | Checked | Unchecked |
|---|---|---|
| Extends | `Exception` (not `RuntimeException`) | `RuntimeException` |
| Compiler forces handling? | **Yes**: catch it or declare `throws` | No |
| Means | Expected, recoverable situations (file missing, network down) | Programming bugs or invalid input |

## try / catch / finally

```java
try {
    int n = Integer.parseInt(input);
} catch (NumberFormatException e) {       // most specific first
    System.out.println("Not a number");
} catch (Exception e) {
    System.out.println("Something else");
} finally {
    System.out.println("Always runs");    // cleanup goes here
}
```

`finally` runs whether or not an exception happened, **even after a `return`** in `try` or `catch`. The only exceptions are `System.exit()` or the JVM crashing.

> **Warning:** Never `return` from `finally`: it silently swallows any exception thrown in `try`.

## try-with-resources (Java 7+)

Anything that implements `AutoCloseable` is closed automatically, in reverse order, even if an exception occurs.

```java
try (Connection con = dataSource.getConnection();
     PreparedStatement ps = con.prepareStatement(sql)) {
    ...
}   // ps.close(), then con.close(), run automatically
```

## Throwing and custom exceptions

```java
class InsufficientBalanceException extends RuntimeException {
    InsufficientBalanceException(String message) { super(message); }
}

void withdraw(double amount) {
    if (amount > balance) {
        throw new InsufficientBalanceException("Balance too low: " + balance);
    }
    balance -= amount;
}
```

- `throw` actually throws an exception object.
- `throws` in a method signature *declares* that it might throw (needed for checked exceptions).

## Good practices

1. **Don't swallow:** an empty `catch (Exception e) {}` hides bugs. At least log it.
2. **Catch what you can handle;** let the rest propagate.
3. **Keep the cause:** `throw new ServiceException("Order failed", e);` preserves the original stack trace.
4. In Spring Boot, handle errors in one place with `@RestControllerAdvice` + `@ExceptionHandler`.

> **Interview:** "Does `@Transactional` roll back on every exception?" **No.** By default it rolls back only on **unchecked** exceptions (`RuntimeException` and `Error`). For checked exceptions, use `@Transactional(rollbackFor = Exception.class)`.
