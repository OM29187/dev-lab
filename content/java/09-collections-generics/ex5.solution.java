import java.util.*;

public class Main {
    // "Recently viewed" products, like on a shopping site.
    // TODO:
    //  - view(p): p becomes the MOST recent. If p was already in the list, move it to the front
    //             (no duplicates).
    //  - keep at most `capacity` products: drop the OLDEST when it's full.
    //  - recent(): the products, most recent first.
    static class RecentlyViewed {
        private final int capacity;
        private final Deque<String> items = new ArrayDeque<>();

        RecentlyViewed(int capacity) {
            this.capacity = capacity;
        }

        void view(String product) {
            items.remove(product);          // O(n), fine for a small capacity
            items.addFirst(product);
            if (items.size() > capacity) {
                items.removeLast();
            }
        }

        List<String> recent() {
            return new ArrayList<>(items);  // a copy: callers can't change our state
        }
    }

    public static void main(String[] args) {
        RecentlyViewed rv = new RecentlyViewed(3);
        rv.view("phone");
        rv.view("case");
        rv.view("charger");
        System.out.println(rv.recent());

        rv.view("case");
        System.out.println(rv.recent());

        rv.view("earbuds");
        System.out.println(rv.recent());

        // Remove every product shorter than 5 letters, without a ConcurrentModificationException.
        List<String> catalog = new ArrayList<>(List.of("tv", "laptop", "pen", "monitor", "mouse"));
        catalog.removeIf(p -> p.length() < 5);
        System.out.println(catalog);
    }
}
