# Annotations and reflection: how Spring "magic" works

`@RestController`, `@Autowired`, `@Transactional`, `@NotBlank`, `@Test`: modern Java code is full of annotations. An annotation does **nothing** by itself. It's metadata, and some *other* code (the compiler, a framework, an annotation processor) reads it and acts on it. Once you understand that, Spring stops being magic.

## Built-in annotations

| Annotation | Read by | Purpose |
|---|---|---|
| `@Override` | compiler | error if the method doesn't actually override anything |
| `@Deprecated(since = "2.0", forRemoval = true)` | compiler, IDE | warn callers not to use it |
| `@SuppressWarnings("unchecked")` | compiler | silence a specific warning |
| `@FunctionalInterface` | compiler | error if the interface doesn't have exactly one abstract method |
| `@SafeVarargs` | compiler | promise that a generic varargs method is safe |

## Writing your own annotation

```java
@Retention(RetentionPolicy.RUNTIME)      // keep it at runtime, so reflection can see it
@Target(ElementType.METHOD)              // only allowed on methods
public @interface Audit {
    String action();                     // an element (required)
    boolean logArgs() default false;     // an element with a default (optional)
}

@Audit(action = "DELETE_USER", logArgs = true)
public void deleteUser(long id) { ... }
```

- Element types are limited to: primitives, `String`, `Class`, enums, other annotations, and arrays of these.
- An element named `value` can be set without its name: `@Size(10)` means `@Size(value = 10)`.

### Meta-annotations: annotations on annotations

| Meta-annotation | Controls |
|---|---|
| `@Retention` | **how long** it's kept: `SOURCE` (compiler only, like `@Override`), `CLASS` (in the `.class` file but not at runtime, **the default**), `RUNTIME` (visible to reflection) |
| `@Target` | **where** it can go: `TYPE`, `METHOD`, `FIELD`, `PARAMETER`, `CONSTRUCTOR`, … |
| `@Inherited` | subclasses inherit it from a superclass (class level only) |
| `@Documented` | shows up in Javadoc |
| `@Repeatable` | can be used several times on the same element |

> **Warning:** Forget `@Retention(RetentionPolicy.RUNTIME)` and your annotation silently **disappears** at runtime: `isAnnotationPresent` returns `false`, and your framework code does nothing.

## Reflection: inspecting classes at runtime

```java
Class<?> type = user.getClass();                          // or User.class
for (Field f : type.getDeclaredFields()) {                // all fields declared in this class
    f.setAccessible(true);                                // allow reading private fields
    Object value = f.get(user);
    System.out.println(f.getName() + " = " + value);
}

for (Method m : type.getDeclaredMethods()) {
    Audit audit = m.getAnnotation(Audit.class);           // null if it isn't there
    if (audit != null) {
        System.out.println(m.getName() + " -> " + audit.action());
    }
}

Object created = type.getDeclaredConstructor().newInstance();   // create an object by its class
```

Reflection is how frameworks work with classes they've never seen: Spring creates your beans, Jackson fills your DTOs from JSON, Hibernate reads your `@Entity` fields, JUnit finds your `@Test` methods.

Downsides: it's slower than direct calls, it bypasses compile-time checks (typos become runtime errors), and it breaks encapsulation (`setAccessible(true)`). Use it in frameworks and tools, rarely in business code.

> **Note:** `getDeclaredMethods()` and `getDeclaredFields()` don't guarantee any particular order. Sort them by name if the order matters.

## How Spring uses annotations

1. **Component scanning:** at startup, Spring scans your packages for classes annotated with `@Component` (or `@Service`, `@Repository`, `@Controller`, `@RestController`, which are themselves annotated with `@Component`, and that's how they're recognised).
2. **Bean creation:** it creates the objects with reflection, finds the constructor (or `@Autowired` fields), and injects the dependencies.
3. **Proxies (AOP):** for annotations like `@Transactional`, `@Cacheable`, `@Async` and `@PreAuthorize`, Spring wraps your bean in a **proxy** object. Other beans get the proxy injected. The proxy runs the extra behaviour (start a transaction, check the cache) **around** the call to your real method.

```
controller ──calls──▶ [ proxy: begin tx ] ──▶ OrderService.place() ──▶ [ proxy: commit / rollback ]
```

### The self-invocation trap

```java
@Service
class OrderService {
    public void placeAll(List<Order> orders) {
        for (Order o : orders) {
            place(o);                     // this.place(): a direct call, NOT through the proxy
        }
    }

    @Transactional
    public void place(Order o) { ... }    // no transaction when called from placeAll!
}
```

The annotation only works when the call goes **through the proxy**. A call from inside the same class goes directly to `this`. Fixes: put `@Transactional` on the outer method, move `place` to another bean, or (rarely) inject the bean's own proxy.

> **Interview:** "Why doesn't `@Transactional` work on a private method?" Spring's proxy can only intercept public (since Spring 6, also protected and package-private, for class-based proxies) methods called from **outside** the bean. Private methods and self-calls skip the proxy.

## Compile-time annotation processing

Some annotations are processed by the **compiler**, through annotation processors, and generate code:

- **Lombok:** `@Getter`, `@Setter`, `@Builder`, `@RequiredArgsConstructor`, `@Slf4j` add methods and fields to your class during compilation.
- **MapStruct:** `@Mapper` generates DTO ↔ entity mapping code.
- **JPA metamodel**, **Dagger**, and others.

There's no reflection at runtime, so it's as fast as hand-written code.

## Bean Validation

```java
record CreateUserRequest(
        @NotBlank String name,
        @Email String email,
        @Min(18) int age) { }

@PostMapping("/users")
ResponseEntity<?> create(@Valid @RequestBody CreateUserRequest req) { ... }
```

`@Valid` tells Spring to run the validator, which reads the annotations by reflection. Failures become a `MethodArgumentNotValidException`, usually turned into a `400 Bad Request` by a `@RestControllerAdvice`.

> **Remember:** An annotation is just metadata; something has to read it. `RUNTIME` retention + reflection = framework behaviour. Spring adds behaviour through proxies, so self-calls and private methods skip it.
