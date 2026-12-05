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
        return 0;
    }

    public static void main(String[] args) throws Exception {
        System.out.println(parallelSum(10, 2));
        System.out.println(parallelSum(1_000_000, 4));
        System.out.println(parallelSum(7, 3));
        System.out.println("expected for 1_000_000: " + (1_000_000L * 1_000_001 / 2));
    }
}
