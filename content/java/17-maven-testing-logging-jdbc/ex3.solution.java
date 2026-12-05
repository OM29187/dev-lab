import java.util.*;

public class Main {
    // ----- production code (don't change) -----
    interface PaymentGateway {
        boolean charge(String orderId, int amount);
    }

    interface EmailSender {
        void send(String to, String message);
    }

    static class OrderService {
        private final PaymentGateway gateway;
        private final EmailSender email;

        OrderService(PaymentGateway gateway, EmailSender email) {
            this.gateway = gateway;
            this.email = email;
        }

        String checkout(String orderId, String customer, int amount) {
            if (amount <= 0) throw new IllegalArgumentException("amount must be positive");
            boolean paid = gateway.charge(orderId, amount);
            if (!paid) return "FAILED";
            email.send(customer, "Order " + orderId + " confirmed");
            return "PAID";
        }
    }

    // ----- test doubles: TODO -----
    // FakeGateway: returns whatever was set with willReturn(...), and records every
    //              charge as "orderId:amount" in `charges`.
    static class FakeGateway implements PaymentGateway {
        final List<String> charges = new ArrayList<>();
        private boolean result;

        void willReturn(boolean result) {
            this.result = result;
        }

        @Override
        public boolean charge(String orderId, int amount) {
            charges.add(orderId + ":" + amount);
            return result;
        }
    }

    // FakeEmail: records every email as "to -> message" in `sent`. Sends nothing for real.
    static class FakeEmail implements EmailSender {
        final List<String> sent = new ArrayList<>();

        @Override
        public void send(String to, String message) {
            sent.add(to + " -> " + message);
        }
    }

    // ----- the "tests" (don't change) -----
    public static void main(String[] args) {
        // test 1: successful payment sends one confirmation email
        FakeGateway gw1 = new FakeGateway();
        FakeEmail mail1 = new FakeEmail();
        gw1.willReturn(true);
        String status1 = new OrderService(gw1, mail1).checkout("A1", "asha@shop.com", 500);
        report("success sends email",
                status1.equals("PAID") && gw1.charges.equals(List.of("A1:500"))
                        && mail1.sent.equals(List.of("asha@shop.com -> Order A1 confirmed")));

        // test 2: failed payment sends no email
        FakeGateway gw2 = new FakeGateway();
        FakeEmail mail2 = new FakeEmail();
        gw2.willReturn(false);
        String status2 = new OrderService(gw2, mail2).checkout("B2", "ravi@shop.com", 300);
        report("failure sends no email",
                status2.equals("FAILED") && gw2.charges.equals(List.of("B2:300")) && mail2.sent.isEmpty());

        // test 3: invalid amount never reaches the gateway
        FakeGateway gw3 = new FakeGateway();
        FakeEmail mail3 = new FakeEmail();
        try {
            new OrderService(gw3, mail3).checkout("C3", "x@y.com", 0);
            report("invalid amount rejected", false);
        } catch (IllegalArgumentException e) {
            report("invalid amount rejected", gw3.charges.isEmpty() && mail3.sent.isEmpty());
        }
    }

    static void report(String name, boolean ok) {
        System.out.println((ok ? "PASS " : "FAIL ") + name);
    }
}
