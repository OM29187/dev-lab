import java.util.List;

public class Main {
    // TODO: return a description for each kind of value:
    //   Integer n  -> "int " + n, or "negative int " + n when n < 0
    //   String s   -> "text of length " + s.length()
    //   List<?> l  -> "list with " + l.size() + " items"
    //   null       -> "nothing"
    //   anything else -> "unknown: " + the class's simple name (e.g. "unknown: Double")
    // Use pattern matching: `if (o instanceof Integer n)` or a Java 21 `switch`.
    static String describe(Object o) {
        return switch (o) {
            case null -> "nothing";
            case Integer n when n < 0 -> "negative int " + n;
            case Integer n -> "int " + n;
            case String s -> "text of length " + s.length();
            case List<?> l -> "list with " + l.size() + " items";
            default -> "unknown: " + o.getClass().getSimpleName();
        };
    }

    public static void main(String[] args) {
        System.out.println(describe(42));
        System.out.println(describe(-3));
        System.out.println(describe("hello"));
        System.out.println(describe(List.of(1, 2, 3)));
        System.out.println(describe(null));
        System.out.println(describe(3.14));
    }
}
