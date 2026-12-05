import java.util.concurrent.*;

public class Main {
    // Two slow "remote services". Each takes about 300 ms.
    static int fetchPrice(String product) {
        sleep(300);
        return product.equals("laptop") ? 55000 : 1200;
    }

    static int fetchStock(String product) {
        sleep(300);
        if (product.equals("drone")) throw new IllegalStateException("stock service timeout");
        return product.equals("laptop") ? 3 : 0;
    }

    // TODO: call fetchPrice and fetchStock IN PARALLEL with CompletableFuture.supplyAsync,
    //       combine them into  "<product>: Rs <price>, <stock> in stock"
    //       If anything fails, return "<product>: unavailable" instead of throwing.
    //       The whole call must take about 300 ms, not 600 ms.
    static String productCard(String product) {
        int price = fetchPrice(product);
        int stock = fetchStock(product);
        return product + ": Rs " + price + ", " + stock + " in stock";
    }

    public static void main(String[] args) {
        long start = System.currentTimeMillis();
        System.out.println(productCard("laptop"));
        long ms = System.currentTimeMillis() - start;
        System.out.println(ms < 500 ? "fast: ran in parallel" : "slow: ran one after the other");

        System.out.println(productCard("mouse"));
        System.out.println(productCard("drone"));
    }

    static void sleep(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
