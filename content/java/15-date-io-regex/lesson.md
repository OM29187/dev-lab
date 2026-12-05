# Practical APIs: dates and times, files, regular expressions

Three APIs you'll use in almost every backend task: storing and comparing dates, reading and writing files (CSV imports, reports, logs), and validating or extracting text with regex.

## Dates and times: `java.time`

The old `java.util.Date`, `Calendar` and `SimpleDateFormat` are **mutable**, confusing (months start at 0 in `Calendar`), and **not thread-safe**. Since Java 8, use `java.time`: every class is **immutable** and thread-safe.

| Class | Holds | Example | Use for |
|---|---|---|---|
| `LocalDate` | date only | `2026-12-05` | birthdays, due dates |
| `LocalTime` | time only | `09:30` | opening hours |
| `LocalDateTime` | date + time, **no zone** | `2026-12-05T09:30` | local schedules |
| `ZonedDateTime` | date + time + zone | `2026-12-05T09:30+05:30[Asia/Kolkata]` | showing times to a user |
| `Instant` | a point on the UTC timeline | `2026-12-05T04:00:00Z` | timestamps, logs, `createdAt` |
| `Duration` | an amount of time in seconds/nanos | `PT2H30M` | timeouts, "took 120 ms" |
| `Period` | an amount in years/months/days | `P1Y2M3D` | age, subscription length |

```java
LocalDate today = LocalDate.now();
LocalDate due = today.plusDays(30);              // returns a NEW object
today.plusDays(1);                               // does nothing useful: the result is thrown away!

LocalDate birth = LocalDate.of(1998, 3, 15);     // months are 1-12, not 0-11
int age = Period.between(birth, today).getYears();
long days = ChronoUnit.DAYS.between(today, due); // 30

boolean late = today.isAfter(due);
DayOfWeek dow = today.getDayOfWeek();            // SATURDAY

LocalDate.of(2024, 1, 31).plusMonths(1);         // 2024-02-29: clamped to the month's last day
```

### Formatting and parsing

```java
DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd MMM yyyy", Locale.ENGLISH);
String text = fmt.format(LocalDate.of(2026, 12, 5));        // "05 Dec 2026"
LocalDate parsed = LocalDate.parse("2026-12-05");           // ISO format by default
LocalDate custom = LocalDate.parse("05/12/2026", DateTimeFormatter.ofPattern("dd/MM/yyyy"));
```

Watch the letters: `MM` = month, `mm` = **minutes**; `yyyy` = year; `HH` = 0–23 hours, `hh` = 1–12. A `DateTimeFormatter` is immutable, so it's safe to keep as a `static final` constant (unlike `SimpleDateFormat`).

### Time zones: the rule that avoids most bugs

**Store and compute in UTC (`Instant`); convert to the user's zone only for display.**

```java
Instant createdAt = Instant.now();                                    // save this
ZonedDateTime forUser = createdAt.atZone(ZoneId.of("Asia/Kolkata"));  // show this
```

In JPA, `LocalDate` maps to `DATE`, `LocalDateTime` to `TIMESTAMP`, and `Instant` to a UTC timestamp. Set `spring.jpa.properties.hibernate.jdbc.time_zone=UTC` so the JVM's zone doesn't sneak in.

> **Interview:** "Why is `java.time` better than `Date`?" Immutable (thread-safe, no accidental changes), clear separate types for date / time / zone / duration, months start at 1, and better arithmetic and formatting.

## Files: `java.nio.file`

```java
Path path = Path.of("data", "orders.csv");       // data/orders.csv, works on Windows too

List<String> lines = Files.readAllLines(path);   // small files: everything in memory
String text = Files.readString(path);

try (Stream<String> stream = Files.lines(path)) { // big files: one line at a time
    long errors = stream.filter(l -> l.contains("ERROR")).count();
}

Files.writeString(path, "id,amount\n");                              // create or overwrite
Files.write(path, List.of("1,500"), StandardOpenOption.APPEND);      // append lines
Files.exists(path); Files.createDirectories(path.getParent()); Files.delete(path);
```

- `Files.lines` keeps the file open until the stream is closed, so always use **try-with-resources**.
- Reading a 2 GB file with `readAllLines` = `OutOfMemoryError`. Stream it instead.
- These methods throw the checked `IOException`: handle it or declare it.
- The `Files` methods use **UTF-8** by default. Older APIs like `FileReader` used the platform encoding before Java 18, which broke text on Windows.

The older style, `BufferedReader` and `BufferedWriter`, is still common:

```java
try (BufferedReader reader = Files.newBufferedReader(path)) {
    String line;
    while ((line = reader.readLine()) != null) {
        process(line);
    }
}
```

> **Note:** I/O streams (`InputStream`, `Reader`) and the Stream API (`java.util.stream`) are unrelated, despite the name. Byte streams (`InputStream`/`OutputStream`) are for binary data; character streams (`Reader`/`Writer`) are for text.

## Regular expressions

| Pattern | Matches |
|---|---|
| `.` | any character |
| `\d` / `\w` / `\s` | digit / word character `[a-zA-Z0-9_]` / whitespace |
| `[abc]`, `[a-z]`, `[^0-9]` | one of / range / **not** one of |
| `*` / `+` / `?` | 0 or more / 1 or more / 0 or 1 |
| `{3}`, `{2,4}` | exactly 3 / between 2 and 4 |
| `^` / `$` | start / end of the input (or line) |
| `(…)` | a capturing group |
| `a\|b` | a or b |

In a Java string, every backslash is doubled: the regex `\d+` is written `"\\d+"`.

```java
"98765-43210".matches("\\d{5}-\\d{5}");            // true: matches() checks the WHOLE string
"a1b22c333".replaceAll("\\d+", "#");                // "a#b#c#"
"one  two\tthree".split("\\s+");                    // [one, two, three]

Pattern pan = Pattern.compile("([A-Z]{5})(\\d{4})([A-Z])");   // compile once, reuse
Matcher m = pan.matcher("PAN: ABCDE1234F, verified");
if (m.find()) {                                     // find() searches for a match anywhere
    System.out.println(m.group());                  // ABCDE1234F
    System.out.println(m.group(2));                 // 1234
}
```

| Method | Meaning |
|---|---|
| `matcher.matches()` / `String.matches` | does the **whole** input match? |
| `matcher.find()` | is there a match **somewhere**? Call it in a loop for every match |
| `group(n)` | the text captured by group n (`group()` or `group(0)` is the whole match) |

> **Tip:** `String.matches`, `replaceAll` and `split` compile the regex **every time** they're called. In a loop, or for a constant validation rule, use a `static final Pattern`.

> **Warning:** `"a.b.c".split(".")` returns an **empty array**: `.` is a regex that matches every character. Use `split("\\.")` or `Pattern.quote(".")`.

> **Remember:** `java.time` objects are immutable: always use the returned value. Store `Instant` in UTC. Stream big files with try-with-resources. `matches` = whole string, `find` = anywhere.
