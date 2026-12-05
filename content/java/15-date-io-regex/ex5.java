import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.regex.*;
import java.util.stream.*;

public class Main {
    // Each log line looks like:  2026-12-05 10:15:02 ERROR Payment failed for order 42
    //                            <date>     <time>   <LEVEL> <message>
    // TODO 1: write a static final Pattern with groups for the level and the message.
    // TODO 2: read the file line by line with Files.lines (in try-with-resources),
    //         and return how many lines there are per level, as a TreeMap.
    //         Lines that don't match the pattern are skipped.
    static Map<String, Long> countByLevel(Path file) throws IOException {
        return new TreeMap<>();
    }

    // TODO 3: return the messages of all ERROR lines, in file order.
    static List<String> errorMessages(Path file) throws IOException {
        return List.of();
    }

    public static void main(String[] args) throws IOException {
        Path log = Files.createTempFile("app", ".log");
        Files.write(log, List.of(
                "2026-12-05 10:15:01 INFO Server started on port 8080",
                "2026-12-05 10:15:02 ERROR Payment failed for order 42",
                "this line is garbage",
                "2026-12-05 10:16:40 WARN Slow query: 2300 ms",
                "2026-12-05 10:17:03 INFO User asha logged in",
                "2026-12-05 10:18:59 ERROR Database connection lost"));

        System.out.println(countByLevel(log));
        System.out.println(errorMessages(log));

        Files.delete(log);
    }
}
