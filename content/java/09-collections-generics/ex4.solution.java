import java.util.List;

public class Main {
    // TODO 1: make Pair generic, with two type parameters A and B,
    //         so that first() and second() return the right types (no casts in main).
    //         Add swap(): returns a NEW Pair with the values the other way round.
    static class Pair<A, B> {
        private final A first;
        private final B second;

        Pair(A first, B second) {
            this.first = first;
            this.second = second;
        }

        A first() { return first; }
        B second() { return second; }

        Pair<B, A> swap() {
            return new Pair<>(second, first);
        }

        @Override
        public String toString() {
            return "(" + first + ", " + second + ")";
        }
    }

    // TODO 2: make maxOf generic: it should work for any list whose elements are Comparable.
    //         Return the largest element (assume the list is not empty).
    static <T extends Comparable<T>> T maxOf(List<T> items) {
        T best = items.get(0);
        for (T item : items) {
            if (item.compareTo(best) > 0) best = item;
        }
        return best;
    }

    public static void main(String[] args) {
        Pair<String, Integer> p = new Pair<>("age", 30);
        String key = p.first();
        int value = p.second() + 1;
        System.out.println(p + " " + key + " " + value + " " + p.swap());

        System.out.println(maxOf(List.of(3, 17, 8)));
        System.out.println(maxOf(List.of("pear", "apple", "zucchini", "fig")));
    }
}
