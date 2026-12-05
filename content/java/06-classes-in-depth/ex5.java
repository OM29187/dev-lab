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
    // TODO: add what you need so that:
    //  - each ticket gets a unique id: TKT-1, TKT-2, TKT-3, ... in creation order
    //  - the id can never change after the ticket is created
    //  - Ticket.count() returns how many tickets were created

    private final String title;

    Ticket(String title) {
        this.title = title;
    }

    static int count() {
        return 0;
    }

    @Override
    public String toString() {
        return "?" + ": " + title;
    }
}
