import java.util.ArrayList;
import java.util.List;

public class Main {
    // TODO: implement increment() and get() so that they are THREAD-SAFE.
    //       Four threads call increment() 100,000 times each, so the total must be exactly 400000.
    //       Use synchronized (not AtomicInteger: that's the next lesson).
    static class Counter {
        private int count = 0;

        synchronized void increment() {
            count++;
        }

        synchronized int get() {
            return count;
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Counter counter = new Counter();
        List<Thread> threads = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            Thread t = new Thread(() -> {
                for (int j = 0; j < 100_000; j++) {
                    counter.increment();
                }
            });
            threads.add(t);
            t.start();
        }
        for (Thread t : threads) {
            t.join();
        }
        System.out.println("total = " + counter.get());
    }
}
