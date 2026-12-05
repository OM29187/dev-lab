public class Main {
    public static void main(String[] args) {
        Ticket t1 = new Ticket("Login bug");
        Ticket t2 = new Ticket("Slow report");
        Ticket t3 = new Ticket("Typo on home page");

        System.out.println(t1);
        System.out.println(t2);
        System.out.println(t3);
        System.out.println("created: " + Ticket.count());
    }
}

class Ticket {
    private static int created = 0;     // one counter shared by all tickets

    private final String id;            // final: set once in the constructor
    private final String title;

    Ticket(String title) {
        created++;
        this.id = "TKT-" + created;
        this.title = title;
    }

    static int count() {
        return created;
    }

    @Override
    public String toString() {
        return id + ": " + title;
    }
}
