import java.util.*;

public class Main {
    // This cache is a memory leak: it keeps EVERY product ever looked up, forever.
    // TODO: turn it into an LRU (least recently used) cache with a fixed capacity:
    //   - when a new key is added and the cache is full, remove the entry used LEAST recently
    //   - get() counts as a "use": it moves the entry to the most-recent end
    // Hint: LinkedHashMap can do almost all of this for you.
    static class ProductCache {
        private final int capacity;
        private final Map<String, String> map;

        ProductCache(int capacity) {
            this.capacity = capacity;
            // accessOrder = true: iteration order is least -> most recently ACCESSED
            this.map = new LinkedHashMap<>(16, 0.75f, true) {
                @Override
                protected boolean removeEldestEntry(Map.Entry<String, String> eldest) {
                    return size() > ProductCache.this.capacity;   // evict after each put when too big
                }
            };
        }

        String get(String key) {
            return map.get(key);
        }

        void put(String key, String value) {
            map.put(key, value);
        }

        // keys from LEAST to MOST recently used
        List<String> keys() {
            return new ArrayList<>(map.keySet());
        }
    }

    public static void main(String[] args) {
        ProductCache cache = new ProductCache(3);
        cache.put("p1", "Phone");
        cache.put("p2", "Laptop");
        cache.put("p3", "Mouse");
        System.out.println(cache.keys());

        cache.get("p1");                     // p1 is now the most recently used
        cache.put("p4", "Keyboard");         // cache full: evict the least recently used (p2)
        System.out.println(cache.keys());
        System.out.println(cache.get("p2"));

        for (int i = 0; i < 1000; i++) {
            cache.put("bulk" + i, "item");
        }
        System.out.println("size after 1000 puts: " + cache.keys().size());
    }
}
