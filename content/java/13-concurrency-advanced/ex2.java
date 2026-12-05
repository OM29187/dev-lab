import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) {
        CompletableFuture<Integer> price = CompletableFuture.supplyAsync(() -> 20)
                .thenApply(p -> p + 1);
        CompletableFuture<Integer> qty = CompletableFuture.supplyAsync(() -> 2);

        int total = price.thenCombine(qty, (p, q) -> p * q).join();
        System.out.println(total);

        CompletableFuture<String> chained = CompletableFuture.supplyAsync(() -> 7)
                .thenCompose(id -> CompletableFuture.supplyAsync(() -> "user-" + id))
                .thenApply(String::toUpperCase);
        System.out.println(chained.join());

        CompletableFuture<Integer> failing = CompletableFuture.supplyAsync(() -> {
            if (true) throw new IllegalStateException("db down");
            return 1;
        });
        int safe = failing
                .thenApply(x -> x * 100)
                .exceptionally(ex -> {
                    System.out.println("recovered from " + ex.getCause().getMessage());
                    return -1;
                })
                .join();
        System.out.println(safe);

        try {
            CompletableFuture.supplyAsync(() -> 10 / 0).join();
        } catch (CompletionException e) {
            System.out.println(e.getCause().getClass().getSimpleName());
        }
    }
}
