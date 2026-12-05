import java.util.List;

public class Main {
    // TODO 1: make Pair generic, with two type parameters A and B,
    //         so that first() and second() return the right types (no casts in main).
    //         Add swap(): returns a NEW Pair with the values the other way round.
    static class Pair {
        private final Object first;
        private final Object second;

        Pair(Object first, Object second) {
            this.first = first;
            this.second = second;
        }

        Object first() { return first; }
        Object second() { return second; }

        @Override
        public String toString() {
            return "(" + first + ", " + second + ")";
        }
    }

    // TODO 2: make maxOf generic: it should work for any list whose elements are Comparable.
    //         Return the largest element (assume the list is not empty).
    static Object maxOf(List<?> items) {
        return items.get(0);
    }

    public static void main(String[] args) {
        Pair p = new Pair("age", 30);
        System.out.println(p + " " + p.first() + " " + p.second());
        // After your change, replace the two lines above with:
        //   Pair<String, Integer> p = new Pair<>("age", 30);
        //   String key = p.first();
        //   int value = p.second() + 1;
        //   System.out.println(p + " " + key + " " + value + " " + p.swap());

        System.out.println(maxOf(List.of(3, 17, 8)));
        System.out.println(maxOf(List.of("pear", "apple", "zucchini", "fig")));
    }
}
