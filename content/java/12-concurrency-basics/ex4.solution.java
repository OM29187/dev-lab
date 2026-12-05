import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.*;

public class Main {
    // TODO: sum the numbers from 1 to n using `parts` tasks on a thread pool.
    //   - split 1..n into `parts` ranges (the last range takes any remainder)
    //   - submit one Callable<Long> per range to an ExecutorService with `parts` threads
    //   - add up the results of the Futures
    //   - shut the pool down
    static long parallelSum(int n, int parts) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(parts);
        try {
            List<Future<Long>> futures = new ArrayList<>();
            int size = n / parts;
            for (int p = 0; p < parts; p++) {
                int from = p * size + 1;
                int to = (p == parts - 1) ? n : from + size - 1;
                futures.add(pool.submit(() -> {
                    long sum = 0;
                    for (int i = from; i <= to; i++) sum += i;
                    return sum;
                }));
            }
            long total = 0;
            for (Future<Long> f : futures) {
                total += f.get();          // waits for each task
            }
            return total;
        } finally {
            pool.shutdown();
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println(parallelSum(10, 2));
        System.out.println(parallelSum(1_000_000, 4));
        System.out.println(parallelSum(7, 3));
        System.out.println("expected for 1_000_000: " + (1_000_000L * 1_000_001 / 2));
    }
}
