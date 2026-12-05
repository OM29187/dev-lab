# IoC and dependency injection

You use `@Autowired`, `@Service` and `@Repository` every day. This lesson explains **what Spring is actually doing**, so you can answer "Why use Spring at all?" with confidence.

## The problem: classes that build their own dependencies

```java
class OrderService {
    private final EmailSender sender = new EmailSender();   // hard-wired

    void place(String item) {
        // ... save order ...
        sender.send("Order placed: " + item);
    }
}
```

What's wrong with this?

- You **can't test** `OrderService` without sending real emails.
- Switching to SMS means **editing** `OrderService`.
- Every `OrderService` creates its own `EmailSender`, so nothing is shared.

## The fix: dependency injection (DI)

Don't build what you need. **Ask for it** through the constructor.

```java
interface NotificationSender { void send(String msg); }

class OrderService {
    private final NotificationSender sender;

    OrderService(NotificationSender sender) {   // injected from outside
        this.sender = sender;
    }
}

// Whoever creates OrderService decides which sender to use:
new OrderService(new EmailSender());   // production
new OrderService(new FakeSender());    // unit test
```

## Inversion of Control (IoC)

Normally **your code** creates objects and controls their lifecycle. With IoC, a **container** (Spring's `ApplicationContext`) does it:

1. On startup, Spring **scans** for `@Component`, `@Service`, `@Repository` and `@Controller` classes, plus `@Bean` methods.
2. It works out the dependency graph and **creates each bean**, passing the dependencies into constructors.
3. It hands you fully wired objects. You never call `new` on a service.

That's the "inversion": control moves from your code to the framework.

```java
@Service
class OrderService {
    private final NotificationSender sender;
    OrderService(NotificationSender sender) { this.sender = sender; }  // @Autowired not needed with one constructor
}

@Component
class EmailSender implements NotificationSender { ... }
```

## Three ways to inject

| Style | Example | Verdict |
|---|---|---|
| **Constructor** | `OrderService(NotificationSender s)` | ✅ Recommended: fields can be `final`, easy to test, dependencies are obvious |
| Setter | `@Autowired void setSender(...)` | Optional dependencies only |
| Field | `@Autowired private NotificationSender sender;` | ❌ Avoid: hidden dependencies, can't be `final`, hard to test without Spring |

> **Interview:** "Why constructor injection?" Immutability (`final`), the object is always fully initialised, dependencies are explicit, and you can unit test with plain `new` and fakes or mocks.

## Bean scopes

| Scope | Instances |
|---|---|
| `singleton` (**default**) | One per container, shared everywhere |
| `prototype` | A new one each time it's requested |
| `request` / `session` | One per HTTP request / user session (web apps) |

> **Warning:** Singletons are shared by all requests (threads). **Never store per-request data in fields of a `@Service`**, or one user's data can leak into another user's request.

## Two implementations of the same interface?

Spring fails at startup with `NoUniqueBeanDefinitionException`. Fix it with `@Primary` on one bean, or `@Qualifier("smsSender")` at the injection point.

## The request flow in a Spring Boot app

`Angular HttpClient` → **DispatcherServlet** → `@RestController` → `@Service` (business logic, `@Transactional`) → `@Repository` (JPA/JDBC) → **Oracle** → back up the chain → Jackson converts the result to JSON.
