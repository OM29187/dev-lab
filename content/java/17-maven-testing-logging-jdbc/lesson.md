# The Java toolbox: Maven, testing, logging and JDBC

Interviewers at product companies expect you to build, test and debug code professionally, not just write it. This lesson covers the tools around your code: the build (Maven), tests (JUnit 5 + Mockito), logs (SLF4J + Logback) and the database layer that JPA sits on (JDBC).

## Maven

Maven builds the project, downloads dependencies, and runs the tests. Everything is described in `pom.xml`.

```xml
<project>
    <groupId>com.shop</groupId>              <!-- organisation -->
    <artifactId>order-service</artifactId>   <!-- project name -->
    <version>1.0.0-SNAPSHOT</version>        <!-- SNAPSHOT = still in development -->

    <parent>                                 <!-- Spring Boot manages versions for you -->
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.4.1</version>
    </parent>

    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>   <!-- JUnit 5, Mockito, AssertJ -->
            <scope>test</scope>
        </dependency>
    </dependencies>
</project>
```

**groupId + artifactId + version** (the "GAV coordinates") identify every library.

### Dependency scopes

| Scope | On the compile classpath | In tests | Packaged in the app | Example |
|---|---|---|---|---|
| `compile` (default) | ✅ | ✅ | ✅ | Spring, Jackson |
| `provided` | ✅ | ✅ | ❌ (the server provides it) | Servlet API on Tomcat, Lombok |
| `runtime` | ❌ | ✅ | ✅ | JDBC drivers (code only uses the `java.sql` interfaces) |
| `test` | ❌ (main code) | ✅ | ❌ | JUnit, Mockito |

**Transitive dependencies:** if you depend on A, and A depends on B, you get B too. When two libraries need different versions of the same dependency, Maven picks the **nearest** one in the tree, which can cause `NoSuchMethodError` at runtime. Use `mvn dependency:tree` to see what you actually get, and `<exclusions>` or `<dependencyManagement>` to control it.

### The lifecycle

`validate → compile → test → package → verify → install → deploy`

Running a phase runs **every phase before it**: `mvn package` compiles, runs the tests, and builds the jar.

| Command | Does |
|---|---|
| `mvn clean package` | delete `target/`, then compile, test and build the jar |
| `mvn test` | compile and run the unit tests |
| `mvn install` | also copy the jar to your local repository (`~/.m2`) for your other projects |
| `mvn spring-boot:run` | run the app (a plugin goal, not a phase) |
| `mvn package -DskipTests` | build without running tests (use sparingly!) |
| `./mvnw ...` | the **Maven wrapper**: uses the project's pinned Maven version |

> **Note:** **Gradle** does the same job with a Groovy/Kotlin script (`build.gradle`) instead of XML. It's faster with large builds, thanks to incremental builds and a build cache. Concepts map 1:1: `implementation` ≈ compile, `testImplementation` ≈ test, `runtimeOnly` ≈ runtime.

## Testing

### The test pyramid

```
        /\        few:    end-to-end tests (whole system, slow)
       /  \       some:   integration tests (Spring context, real DB with Testcontainers)
      /____\      many:   unit tests (one class, dependencies faked, milliseconds)
```

### JUnit 5

```java
class PriceCalculatorTest {
    private PriceCalculator calc;

    @BeforeEach                                  // runs before EACH test: a fresh object every time
    void setUp() { calc = new PriceCalculator(); }

    @Test
    void appliesTenPercentFestiveDiscount() {
        // given / when / then
        double result = calc.finalPrice(1000, "FESTIVE");
        assertEquals(900.0, result, 0.001);
    }

    @Test
    void rejectsNegativePrice() {
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> calc.finalPrice(-1, "NONE"));
        assertEquals("price must be >= 0", ex.getMessage());
    }

    @ParameterizedTest
    @CsvSource({"100, NONE, 100", "100, BOGO, 50", "60, FLAT100, 0"})
    void discounts(double price, String type, double expected) {
        assertEquals(expected, calc.finalPrice(price, type), 0.001);
    }
}
```

Other annotations: `@BeforeAll`/`@AfterAll` (once per class, static), `@AfterEach`, `@DisplayName`, `@Disabled`. **AssertJ** gives readable assertions: `assertThat(list).hasSize(2).contains("x");`.

### Mockito: replace dependencies with mocks

```java
@ExtendWith(MockitoExtension.class)
class OrderServiceTest {
    @Mock PaymentGateway gateway;          // a fake implementation, generated at runtime
    @Mock EmailSender email;
    @InjectMocks OrderService service;     // the real class under test, with the mocks injected

    @Test
    void failedPaymentSendsNoEmail() {
        when(gateway.charge(500)).thenReturn(false);       // stub: decide what the mock returns

        Order order = service.checkout(new Order(500));

        assertEquals(Status.FAILED, order.status());
        verify(gateway).charge(500);                       // check the interaction happened
        verifyNoInteractions(email);                       // and this one didn't
    }
}
```

- A **stub** returns canned answers (`when(...).thenReturn(...)`). A **mock** also records calls, so you can `verify` them.
- Mock the things your class *talks to* (repositories, HTTP clients, other services), not the class you're testing, and not simple value objects.
- `ArgumentCaptor` captures what was passed, so you can assert on it; `thenThrow(...)` simulates failures.

### Spring Boot test slices

| Annotation | Loads | Use for |
|---|---|---|
| `@WebMvcTest(OrderController.class)` | only the web layer; services are `@MockitoBean`s | controller status codes, JSON, validation |
| `@DataJpaTest` | JPA + an in-memory or Testcontainers DB | repository queries |
| `@SpringBootTest` | the whole application | full integration tests (slowest) |

## Logging: SLF4J + Logback

**SLF4J** is the API (a facade); **Logback** is the default implementation in Spring Boot. Your code only talks to SLF4J, so you can switch the implementation (e.g. to Log4j2) without changing code.

```java
private static final Logger log = LoggerFactory.getLogger(OrderService.class);   // or Lombok's @Slf4j

log.info("Order {} placed by user {}", orderId, userId);   // {} placeholders
log.debug("Cart contents: {}", cart);                      // skipped cheaply if DEBUG is off
log.error("Payment failed for order {}", orderId, ex);     // exception as the LAST argument: stack trace is printed
```

| Level | Use for |
|---|---|
| `ERROR` | something failed and needs attention |
| `WARN` | unexpected but handled (a retry, a fallback was used) |
| `INFO` | important business events (app started, order placed) |
| `DEBUG` | details for developers when diagnosing |
| `TRACE` | very fine-grained (every loop iteration) |

Set levels in `application.yml`: `logging.level.com.shop=DEBUG`, `logging.level.org.hibernate.SQL=DEBUG`.

> **Tip:** Use `{}` placeholders, not `"Order " + id`. With concatenation, the string is built even when the level is disabled. Never log passwords, tokens, card numbers or full personal data. Put a request/correlation id in the **MDC** (`MDC.put("requestId", id)`) so you can find every log line for one request.

> **Warning:** `log.error("Failed: " + e.getMessage())` loses the stack trace, which is the most useful part. Pass the exception itself: `log.error("Failed to place order {}", id, e)`.

## JDBC: what JPA does underneath

```java
String sql = "SELECT id, name, salary FROM employees WHERE dept_id = ? AND salary > ?";

try (Connection conn = dataSource.getConnection();                 // from a pool (HikariCP)
     PreparedStatement ps = conn.prepareStatement(sql)) {
    ps.setLong(1, deptId);                                         // parameters are 1-based
    ps.setInt(2, minSalary);
    try (ResultSet rs = ps.executeQuery()) {
        while (rs.next()) {                                        // move to the next row
            employees.add(new Employee(rs.getLong("id"), rs.getString("name"), rs.getInt("salary")));
        }
    }
}
```

- Always use **`PreparedStatement`** with `?` parameters. Building SQL with `+` and user input allows **SQL injection**. Prepared statements also let the database reuse the query plan.
- Always close `Connection`, `Statement` and `ResultSet` with try-with-resources. A leaked connection never returns to the pool, and the app eventually hangs waiting for one.
- **Transactions:** `conn.setAutoCommit(false)`, then `commit()` or `rollback()`. `@Transactional` does exactly this for you.
- **Connection pooling:** opening a DB connection is slow (TCP, authentication). A pool like **HikariCP** (the Spring Boot default) keeps connections open and lends them out.
- `executeQuery()` for `SELECT`, `executeUpdate()` for `INSERT`/`UPDATE`/`DELETE` (returns the number of rows changed), `addBatch()`/`executeBatch()` for bulk inserts.

The layers in Spring: **JDBC** (raw) → **`JdbcTemplate`** (removes the boilerplate, still SQL) → **JPA/Hibernate** (maps objects to tables) → **Spring Data JPA** (generates repositories from interfaces).

## Javadoc

```java
/**
 * Calculates the price after discount.
 *
 * @param price the original price, must be >= 0
 * @param type  the discount code, e.g. "FESTIVE"
 * @return the discounted price, never negative
 * @throws IllegalArgumentException if the price is negative or the type is unknown
 */
double finalPrice(double price, String type) { ... }
```

Document **public APIs**: what the method promises, not how it works inside. `mvn javadoc:javadoc` generates the HTML.

> **Remember:** Maven: GAV, scopes, and the lifecycle phases run in order. Tests: many fast unit tests, with collaborators mocked. Logs: SLF4J with `{}`, the exception as the last argument, no secrets. JDBC: `PreparedStatement`, try-with-resources, a connection pool.
