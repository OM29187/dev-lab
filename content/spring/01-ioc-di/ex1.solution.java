import java.util.*;

public class Main {
    public static void main(String[] args) {
        FakeSender fake = new FakeSender();
        OrderService service = new OrderService(fake);
        service.place("Laptop");
        service.place("Mouse");
        System.out.println("Fake sender captured: " + fake.messages);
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
    private final NotificationSender sender;

    OrderService(NotificationSender sender) {
        this.sender = sender;
    }

    void place(String item) {
        System.out.println("Saved order: " + item);
        sender.send("Order placed: " + item);
    }
}
