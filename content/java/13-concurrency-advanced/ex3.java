import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Main {
    // Many request threads report page visits at the same time.
    // TODO: make PageStats thread-safe WITHOUT synchronized:
    //   - total(): the number of visits overall          -> use an AtomicInteger
    //   - perPage(): visits per page, sorted by page name -> count in a ConcurrentHashMap
    //   Hint: one atomic map operation per visit. No containsKey/get/put sequence.
    static class PageStats {
        void visit(String page) {
        }

        int total() {
            return 0;
        }

        Map<String, Integer> perPage() {
            return new TreeMap<>();
        }
    }

    public static void main(String[] args) throws InterruptedException {
        PageStats stats = new PageStats();
        String[] pages = {"/home", "/cart", "/home", "/login", "/home", "/cart"};

        ExecutorService pool = Executors.newFixedThreadPool(8);
        for (int i = 0; i < 10_000; i++) {
            String page = pages[i % pages.length];
            pool.submit(() -> stats.visit(page));
        }
        pool.shutdown();
        pool.awaitTermination(10, TimeUnit.SECONDS);

        System.out.println("total = " + stats.total());
        System.out.println(stats.perPage());
    }
}
