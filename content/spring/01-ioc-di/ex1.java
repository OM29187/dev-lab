import java.util.*;

public class Main {
    public static void main(String[] args) {
        // TODO: build the service with a FakeSender instead
        OrderService service = new OrderService();
        service.place("Laptop");
        service.place("Mouse");
        // TODO: print what the fake captured:
        // System.out.println("Fake sender captured: " + fake.messages);
    }
}

interface NotificationSender {
    void send(String message);
}

class EmailSender implements NotificationSender {
    public void send(String message) {
        System.out.println("Sending a REAL email: " + message);
    }
}

class FakeSender implements NotificationSender {
    final List<String> messages = new ArrayList<>();
    public void send(String message) {
        messages.add(message);
    }
}

class OrderService {
    // TODO: depend on the NotificationSender interface, injected via the constructor
    private final EmailSender sender = new EmailSender();

    void place(String item) {
        System.out.println("Saved order: " + item);
        sender.send("Order placed: " + item);
    }
}
