public class Main {
    // TODO: give OrderStatus
    //  - a label for each constant: "New", "Paid", "Shipped", "Delivered", "Cancelled"
    //  - next(): NEW -> PAID -> SHIPPED -> DELIVERED.
    //            DELIVERED and CANCELLED have no next step: throw IllegalStateException
    //  - canCancel(): true only for NEW and PAID
    enum OrderStatus {
        NEW("New"), PAID("Paid"), SHIPPED("Shipped"), DELIVERED("Delivered"), CANCELLED("Cancelled");

        private final String label;

        OrderStatus(String label) {
            this.label = label;
        }

        String label() {
            return label;
        }

        OrderStatus next() {
            return switch (this) {
                case NEW -> PAID;
                case PAID -> SHIPPED;
                case SHIPPED -> DELIVERED;
                case DELIVERED, CANCELLED -> throw new IllegalStateException("no next step after " + label);
            };
        }

        boolean canCancel() {
            return this == NEW || this == PAID;
        }
    }

    public static void main(String[] args) {
        OrderStatus s = OrderStatus.NEW;
        StringBuilder path = new StringBuilder(s.label());
        while (s != OrderStatus.DELIVERED) {
            s = s.next();
            path.append(" -> ").append(s.label());
            if (path.length() > 200) break;   // safety net while the code is unfinished
        }
        System.out.println(path);

        for (OrderStatus st : OrderStatus.values()) {
            System.out.println(st.label() + " canCancel=" + st.canCancel());
        }

        try {
            OrderStatus.CANCELLED.next();
            System.out.println("no exception!");
        } catch (IllegalStateException e) {
            System.out.println("error: " + e.getMessage());
        }
    }
}
